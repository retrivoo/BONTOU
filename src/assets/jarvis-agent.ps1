<#
  JARVIS WINDOWS AGENT  v1.1.0
  ---------------------------------------------------------------
  Runs on your Windows PC (or on an always-on device as a wake relay).

  It keeps a single secure OUTBOUND HTTPS connection to your JARVIS
  server - nothing is ever exposed to the internet, no inbound ports.

  It only executes the actions in the JARVIS action catalog, using
  native Windows features. The AI never gets a shell: there is no
  code path here that runs a command produced by a language model.

  USAGE (on the PC you want to control)
    1. In the JARVIS app: Devices  ->  Add device  ->  copy the code
    2. powershell -ExecutionPolicy Bypass -File .\jarvis-agent.ps1 -PairingCode ABCD1234
    3. Optional: add -Install to start the agent automatically at logon

  USAGE (on an always-on device at home, so you can wake a PC that is off)
    powershell -ExecutionPolicy Bypass -File .\jarvis-agent.ps1 -Relay -PairingCode ABCD1234

  OTHER
    -NoTray     run without the system tray icon (console mode)
    -ShowStatus print the current link status and exit
    -Uninstall  remove autostart entries and local configuration
#>
[CmdletBinding()]
param(
  [string]$Server = "__JARVIS_SERVER__",
  [string]$PairingCode = "",
  [switch]$Relay,
  [switch]$Install,
  [switch]$Uninstall,
  [switch]$ShowStatus,
  [switch]$NoTray,
  [int]$Interval = 4
)

$ErrorActionPreference = "Stop"
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch { }

$script:AgentVersion = "1.1.0"
$script:Root = Join-Path $env:APPDATA "JARVIS"
$script:ConfigPath = Join-Path $script:Root "config.json"
$script:LogPath = Join-Path $script:Root "jarvis.log"
$script:SelfPath = Join-Path $script:Root "jarvis-agent.ps1"
$script:RelayMode = [bool]$Relay.IsPresent
$script:InFlight = @{}
$script:Tick = 0
$script:Config = $null
$script:Registry = @()
$script:InstalledMap = @{}
$script:Timer = $null
$script:TrayIcon = $null
$script:TrayStatus = $null
$script:AudioReady = $false
$script:PromptedForCode = $false
$script:Code = ""
$script:ConsoleMode = $true

# ------------------------------------------------------------------ logging

function Write-JLog {
  param([string]$Message, [string]$Level = "info")
  $line = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss") + "  [" + $Level + "]  " + $Message
  try {
    if ((Test-Path -LiteralPath $script:LogPath) -and ((Get-Item -LiteralPath $script:LogPath).Length -gt 1048576)) {
      Remove-Item -LiteralPath $script:LogPath -Force
    }
    Add-Content -LiteralPath $script:LogPath -Value $line -Encoding UTF8
  } catch { }
  if ($script:ConsoleMode) { Write-Host "  " + $line -ForegroundColor DarkGray }
}

function Write-JBanner {
  Write-Host ""
  Write-Host "   JARVIS AGENT  v$script:AgentVersion" -ForegroundColor Cyan
  if ($script:RelayMode) {
    Write-Host "   mode: HOME WAKE RELAY" -ForegroundColor DarkGray
  } else {
    Write-Host "   mode: PC CONTROL AGENT" -ForegroundColor DarkGray
  }
  Write-Host "   server: $script:Server" -ForegroundColor DarkGray
  Write-Host ""
}

# ------------------------------------------------------------------ config

function Read-JConfig {
  if (Test-Path -LiteralPath $script:ConfigPath) {
    try { return (Get-Content -LiteralPath $script:ConfigPath -Raw | ConvertFrom-Json) } catch { return $null }
  }
  return $null
}

function Write-JConfig {
  param($Config)
  New-Item -ItemType Directory -Force -Path $script:Root | Out-Null
  $Config | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $script:ConfigPath -Encoding UTF8
}

function New-JToken {
  $bytes = New-Object byte[] 24
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  $rng.GetBytes($bytes)
  $rng.Dispose()
  return (($bytes | ForEach-Object { $_.ToString("x2") }) -join "")
}

# ------------------------------------------------------------------ transport

function Invoke-JBackend {
  param([hashtable]$Payload)
  $json = $Payload | ConvertTo-Json -Depth 12 -Compress
  $uri = $script:Server.TrimEnd("/") + "/functions/jarvisAgent"
  return Invoke-RestMethod -Uri $uri -Method Post -Body $json -ContentType "application/json" -TimeoutSec 15
}

# ------------------------------------------------------------------ machine info

function Get-JLanBroadcasts {
  $list = New-Object System.Collections.ArrayList
  try {
    $addrs = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction Stop | Where-Object { $_.IPAddress -notmatch "^(127\.|169\.254\.)" }
    foreach ($a in $addrs) {
      $parts = $a.IPAddress.Split(".")
      if ($parts.Count -eq 4) {
        if ($a.PrefixLength -eq 16) { [void]$list.Add($parts[0] + "." + $parts[1] + ".255.255") }
        else { [void]$list.Add($parts[0] + "." + $parts[1] + "." + $parts[2] + ".255") }
      }
    }
  } catch { }
  [void]$list.Add("255.255.255.255")
  return ($list | Select-Object -Unique)
}

function Get-JNetworkProfile {
  $adapters = New-Object System.Collections.ArrayList
  $mac = ""
  $broadcast = ""
  try {
    $items = Get-NetAdapter -ErrorAction Stop | Where-Object { $_.Status -eq "Up" }
    foreach ($a in $items) {
      $ip = ""
      try {
        $v4 = Get-NetIPAddress -InterfaceIndex $a.ifIndex -AddressFamily IPv4 -ErrorAction Stop | Select-Object -First 1
        if ($v4) { $ip = [string]$v4.IPAddress }
      } catch { }
      $wol = ""
      try {
        $pm = Get-NetAdapterPowerManagement -Name $a.Name -ErrorAction Stop
        if ($null -ne $pm.WakeOnMagicPacket) { $wol = [string]$pm.WakeOnMagicPacket }
      } catch { }
      $entry = [ordered]@{
        name          = [string]$a.Name
        description   = [string]$a.InterfaceDescription
        mac           = [string]$a.MacAddress
        media         = [string]$a.MediaType
        speed         = [string]$a.LinkSpeed
        ip            = $ip
        wake_on_magic = $wol
      }
      [void]$adapters.Add($entry)
      if (-not $mac -and $a.MacAddress) { $mac = [string]$a.MacAddress }
      if (-not $broadcast -and $ip) {
        $parts = $ip.Split(".")
        if ($parts.Count -eq 4) { $broadcast = $parts[0] + "." + $parts[1] + "." + $parts[2] + ".255" }
      }
    }
  } catch {
    Write-JLog ("Network adapter query failed: " + $_.Exception.Message) "warn"
  }
  return @{ adapters = @($adapters); mac = $mac; broadcast = $broadcast }
}

function Get-JWolState {
  param($Adapters)
  $ready = $false
  $armed = ""
  try { $armed = ((powercfg /devicequery wake_armed) -join " | ") } catch { }
  foreach ($a in $Adapters) {
    if ($a.wake_on_magic -eq "Enabled") { $ready = $true }
    if ($armed -and $a.description -and ($armed -like ("*" + $a.description + "*"))) { $ready = $true }
  }
  return @{ ready = $ready; armed = $armed }
}

function Add-JInstalledEntry {
  param($Map, $Order, [string]$Name, [string]$Path, [string]$LaunchArgs)
  if (-not $Name) { return }
  $clean = $Name.Trim()
  if (-not $clean) { return }
  $key = ($clean -replace "\.exe$", "").ToLower()
  if (-not $key) { return }
  if ($Map.ContainsKey($key)) {
    # Keep the richer entry: a real executable path beats a bare name.
    if ($Path -and -not $Map[$key].path) { $Map[$key] = @{ name = $Map[$key].name; path = $Path; args = $LaunchArgs } }
    return
  }
  $Map[$key] = @{ name = $clean; path = $Path; args = $LaunchArgs }
  [void]$Order.Add($key)
}

function Get-JStartMenuApps {
  $found = New-Object System.Collections.ArrayList
  $shell = $null
  try { $shell = New-Object -ComObject WScript.Shell } catch { }
  $roots = @(
    (Join-Path $env:ProgramData "Microsoft\Windows\Start Menu\Programs"),
    (Join-Path $env:APPDATA "Microsoft\Windows\Start Menu\Programs")
  )
  foreach ($root in $roots) {
    if (-not (Test-Path -LiteralPath $root)) { continue }
    try {
      $links = @(Get-ChildItem -LiteralPath $root -Filter "*.lnk" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 220)
      foreach ($link in $links) {
        $name = [string]$link.BaseName
        if ($name -match "(?i)(uninstall|readme|help|documentation|release notes|website|manual|license)") { continue }
        $exe = ""
        $launchArgs = ""
        if ($shell) {
          try {
            $shortcut = $shell.CreateShortcut($link.FullName)
            $exe = [string]$shortcut.TargetPath
            $launchArgs = [string]$shortcut.Arguments
          } catch { }
        }
        [void]$found.Add(@{ name = $name; path = $exe; args = $launchArgs })
      }
    } catch { }
  }
  return @($found)
}

function Get-JRegisteredApps {
  $found = New-Object System.Collections.ArrayList
  $roots = @(
    "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths",
    "HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\App Paths",
    "HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths"
  )
  foreach ($root in $roots) {
    try {
      foreach ($item in @(Get-ChildItem -LiteralPath $root -ErrorAction SilentlyContinue)) {
        $exe = ""
        try { $exe = [string]$item.GetValue("") } catch { }
        $name = [System.IO.Path]::GetFileNameWithoutExtension([string]$item.PSChildName)
        [void]$found.Add(@{ name = $name; path = $exe; args = "" })
      }
    } catch { }
  }
  return @($found)
}

# Full inventory of everything this PC can launch, with the real executable path
# wherever Windows knows it. This is the diagnostics the app turns into
# one-tap quick commands, and what makes "open Discord" launch Discord itself.
function Get-JInstalledApps {
  $map = @{}
  $order = New-Object System.Collections.ArrayList

  foreach ($app in (Get-JStartMenuApps)) { Add-JInstalledEntry -Map $map -Order $order -Name $app.name -Path $app.path -LaunchArgs $app.args }
  foreach ($app in (Get-JRegisteredApps)) { Add-JInstalledEntry -Map $map -Order $order -Name $app.name -Path $app.path -LaunchArgs "" }
  try {
    foreach ($entry in @(Get-StartApps -ErrorAction Stop)) {
      Add-JInstalledEntry -Map $map -Order $order -Name ([string]$entry.Name) -Path "" -LaunchArgs ""
    }
  } catch { }

  $script:InstalledMap = $map

  $out = New-Object System.Collections.ArrayList
  foreach ($key in @($order | Sort-Object)) {
    $hit = $map[$key]
    if (-not $hit) { continue }
    $line = [string]$hit.name
    if ($hit.path) { $line = $line + "|" + [string]$hit.path }
    if ($hit.args) { $line = $line + "|" + [string]$hit.args }
    [void]$out.Add($line)
    if ($out.Count -ge 250) { break }
  }
  return @($out)
}

# Turn a spoken name (or a pasted path) into something that really launches.
function Resolve-JLaunch {
  param([string]$Name, [string]$PathHint)

  if ($PathHint -and (Test-Path -LiteralPath $PathHint)) { return @{ path = $PathHint; args = "" } }
  if ($Name -and (Test-Path -LiteralPath $Name)) { return @{ path = $Name; args = "" } }

  $key = ""
  if ($Name) { $key = ($Name -replace "\.exe$", "").ToLower() }
  if (-not $key) { return $null }

  if ($script:InstalledMap.ContainsKey($key)) {
    $hit = $script:InstalledMap[$key]
    if ($hit.path -and (Test-Path -LiteralPath $hit.path)) { return @{ path = [string]$hit.path; args = [string]$hit.args } }
  }
  foreach ($candidate in @($script:InstalledMap.Keys)) {
    if (($candidate -like ("*" + $key + "*")) -or ($key -like ("*" + $candidate + "*"))) {
      $hit = $script:InstalledMap[$candidate]
      if ($hit.path -and (Test-Path -LiteralPath $hit.path)) { return @{ path = [string]$hit.path; args = [string]$hit.args } }
    }
  }
  return $null
}

# ------------------------------------------------------------------ audio (CoreAudio)

function Initialize-JAudio {
  if ($script:AudioReady) { return $true }
  try {
    Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;

[ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")]
public class MMDeviceEnumeratorComObject { }

[Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
public interface IMMDeviceEnumerator {
    int EnumAudioEndpoints(int dataFlow, int dwStateMask, out IntPtr ppDevices);
    int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice ppEndpoint);
    int GetDevice(string pwstrId, out IMMDevice ppDevice);
    int RegisterEndpointNotificationCallback(IntPtr pClient);
    int UnregisterEndpointNotificationCallback(IntPtr pClient);
}

[Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
public interface IMMDevice {
    int Activate(ref Guid iid, int dwClsCtx, IntPtr pActivationParams, [MarshalAs(UnmanagedType.IUnknown)] out object ppInterface);
    int OpenPropertyStore(int stgmAccess, out IntPtr ppProperties);
    int GetId([MarshalAs(UnmanagedType.LPWStr)] out string ppstrId);
    int GetState(out int pdwState);
}

[Guid("5CDF2C82-841E-4546-9722-0CF74078229A"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
public interface IAudioEndpointVolume {
    int RegisterControlChangeNotify(IntPtr pNotify);
    int UnregisterControlChangeNotify(IntPtr pNotify);
    int GetChannelCount(out int pnChannelCount);
    int SetMasterVolumeLevel(float fLevelDB, Guid pguidEventContext);
    int SetMasterVolumeLevelScalar(float fLevel, Guid pguidEventContext);
    int GetMasterVolumeLevel(out float pfLevelDB);
    int GetMasterVolumeLevelScalar(out float pfLevel);
    int SetChannelVolumeLevel(uint nChannel, float fLevelDB, Guid pguidEventContext);
    int SetChannelVolumeLevelScalar(uint nChannel, float fLevel, Guid pguidEventContext);
    int GetChannelVolumeLevel(uint nChannel, out float pfLevelDB);
    int GetChannelVolumeLevelScalar(uint nChannel, out float pfLevel);
    int SetMute([MarshalAs(UnmanagedType.Bool)] bool bMute, Guid pguidEventContext);
    int GetMute(out bool pbMute);
    int GetVolumeStepInfo(out uint pnStep, out uint pnStepCount);
    int VolumeStepUp(Guid pguidEventContext);
    int VolumeStepDown(Guid pguidEventContext);
    int QueryHardwareSupport(out uint pdwHardwareSupportMask);
    int GetVolumeRange(out float pflVolumeMindB, out float pflVolumeMaxdB, out float pflVolumeIncrementdB);
}

public class JarvisAudio {
    private static IAudioEndpointVolume Endpoint() {
        IMMDeviceEnumerator enumerator = (IMMDeviceEnumerator)(new MMDeviceEnumeratorComObject());
        IMMDevice device;
        enumerator.GetDefaultAudioEndpoint(0, 1, out device);
        Guid iid = typeof(IAudioEndpointVolume).GUID;
        object obj;
        device.Activate(ref iid, 23, IntPtr.Zero, out obj);
        return (IAudioEndpointVolume)obj;
    }
    public static float GetLevel() { float v; Endpoint().GetMasterVolumeLevelScalar(out v); return v; }
    public static void SetLevel(float level) { Endpoint().SetMasterVolumeLevelScalar(level, Guid.Empty); }
    public static bool GetMute() { bool m; Endpoint().GetMute(out m); return m; }
    public static void SetMute(bool m) { Endpoint().SetMute(m, Guid.Empty); }
}
"@ -ErrorAction Stop
    $script:AudioReady = $true
    return $true
  } catch {
    Write-JLog ("Audio interface unavailable: " + $_.Exception.Message) "warn"
    return $false
  }
}

function Get-JVolume {
  if (-not (Initialize-JAudio)) { throw "Audio control is unavailable on this PC." }
  return @{ level = [JarvisAudio]::GetLevel(); muted = [JarvisAudio]::GetMute() }
}

function Set-JVolume {
  param([int]$Percent)
  if (-not (Initialize-JAudio)) { throw "Audio control is unavailable on this PC." }
  $p = [math]::Max(0, [math]::Min(100, $Percent))
  [JarvisAudio]::SetLevel([float]($p / 100.0))
  return [int][math]::Round([JarvisAudio]::GetLevel() * 100)
}

function Set-JMute {
  param([bool]$Mute)
  if (-not (Initialize-JAudio)) { throw "Audio control is unavailable on this PC." }
  [JarvisAudio]::SetMute($Mute)
  return [JarvisAudio]::GetMute()
}

# ------------------------------------------------------------------ telemetry

function Get-JTelemetry {
  param([switch]$Full)
  $t = [ordered]@{}
  try {
    $cpu = Get-CimInstance Win32_PerfFormattedData_PerfOS_Processor -ErrorAction Stop | Where-Object { $_.Name -eq "_Total" } | Select-Object -First 1
    if ($cpu) { $t.cpu_percent = [int]$cpu.PercentProcessorTime }
  } catch { }
  try {
    $os = Get-CimInstance Win32_OperatingSystem -ErrorAction Stop
    $t.ram_total_gb = [math]::Round(($os.TotalVisibleMemorySize / 1048576), 2)
    $t.ram_used_gb = [math]::Round((($os.TotalVisibleMemorySize - $os.FreePhysicalMemory) / 1048576), 2)
    $t.uptime_minutes = [int]((New-TimeSpan -Start $os.LastBootUpTime).TotalMinutes)
  } catch { }
  try {
    $bat = Get-CimInstance Win32_Battery -ErrorAction Stop | Select-Object -First 1
    if ($bat -and $null -ne $bat.EstimatedChargeRemaining) { $t.battery_percent = [int]$bat.EstimatedChargeRemaining }
  } catch { }
  try {
    $disk = Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" -ErrorAction Stop | Select-Object -First 1
    if ($disk) {
      $t.disk_total_gb = [math]::Round(($disk.Size / 1073741824), 1)
      $t.disk_free_gb = [math]::Round(($disk.FreeSpace / 1073741824), 1)
    }
  } catch { }
  try {
    $vol = Get-JVolume
    $t.volume_percent = [int][math]::Round($vol.level * 100)
    $t.muted = [bool]$vol.muted
  } catch { }
  try {
    $apps = Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowTitle } | Select-Object -ExpandProperty ProcessName -Unique
    $t.running_apps = @($apps | Select-Object -First 20)
  } catch { }
  if ($Full) {
    try { $t.cpu_name = [string](Get-CimInstance Win32_Processor -ErrorAction Stop | Select-Object -First 1).Name } catch { }
    try { $t.gpu_name = [string](Get-CimInstance Win32_VideoController -ErrorAction Stop | Select-Object -First 1).Name } catch { }
    try {
      $gpu = Get-Counter -Counter "\GPU Engine(*)\Utilization Percentage" -ErrorAction Stop
      $sum = ($gpu.CounterSamples | Measure-Object -Property CookedValue -Sum).Sum
      if ($null -ne $sum) { $t.gpu_percent = [int][math]::Round([math]::Min(100, [double]$sum)) }
    } catch { }
    try {
      $thermal = Get-CimInstance -Namespace "root/wmi" -ClassName MSAcpi_ThermalZoneTemperature -ErrorAction Stop | Select-Object -First 1
      if ($thermal) { $t.cpu_temp_c = [int][math]::Round(($thermal.CurrentTemperature / 10) - 273.15) }
    } catch { }
    try { $t.os_name = [string](Get-CimInstance Win32_OperatingSystem).Caption } catch { }
  }
  return $t
}

# ------------------------------------------------------------------ wake on lan

function Send-JMagicPacket {
  param([string]$Mac, [string]$Hint)
  $clean = ($Mac -replace "[^0-9A-Fa-f]", "")
  if ($clean.Length -ne 12) { throw ("The MAC address is not valid: " + $Mac) }
  $packet = New-Object byte[] 102
  for ($i = 0; $i -lt 6; $i++) { $packet[$i] = 255 }
  $macBytes = New-Object byte[] 6
  for ($i = 0; $i -lt 6; $i++) { $macBytes[$i] = [Convert]::ToByte($clean.Substring($i * 2, 2), 16) }
  for ($i = 1; $i -le 16; $i++) { [Array]::Copy($macBytes, 0, $packet, $i * 6, 6) }

  $targets = New-Object System.Collections.ArrayList
  foreach ($b in (Get-JLanBroadcasts)) { [void]$targets.Add($b) }
  if ($Hint) { [void]$targets.Add($Hint) }

  $sent = 0
  $errors = @()
  foreach ($target in ($targets | Select-Object -Unique)) {
    try {
      $udp = New-Object System.Net.Sockets.UdpClient
      $udp.EnableBroadcast = $true
      $udp.Connect($target, 9)
      [void]$udp.Send($packet, $packet.Length)
      $udp.Close()
      $sent++
    } catch {
      $errors += ($target + ": " + $_.Exception.Message)
    }
  }
  if ($sent -eq 0) { throw ("Could not send the wake packet. " + ($errors -join "; ")) }
  return ("Wake packet sent to " + $sent + " broadcast address(es)")
}

# ------------------------------------------------------------------ action runner

function Invoke-JStep {
  param($Step)
  $action = [string]$Step.action
  $target = ""
  if ($Step.target) { $target = [string]$Step.target }

  switch ($action) {
    "launch_application" {
      $want = ""
      if ($Step.name) { $want = [string]$Step.name }
      if (-not $want -and $target) { $want = $target }

      # 1. a real executable this PC reported (with the shortcut's own arguments)
      $resolved = Resolve-JLaunch -Name $want -PathHint $target
      if ($resolved) {
        $argText = ""
        if ($Step.args) { $argText = [string]$Step.args }
        elseif ($resolved.args) { $argText = [string]$resolved.args }
        $argList = @()
        if ($argText) { $argList = @($argText) }
        Start-Process -FilePath $resolved.path -ArgumentList $argList | Out-Null
        return @{ ok = $true; detail = ("Launched " + $resolved.path) }
      }

      # 2. packaged / universal apps launch through the shell
      if ($want) {
        try {
          $app = Get-StartApps -ErrorAction Stop | Where-Object { $_.Name -eq $want } | Select-Object -First 1
          if (-not $app) { $app = Get-StartApps -ErrorAction Stop | Where-Object { $_.Name -like ("*" + $want + "*") } | Select-Object -First 1 }
          if ($app) {
            Start-Process ("shell:AppsFolder\" + $app.AppID) | Out-Null
            return @{ ok = $true; detail = ("Launched " + $app.Name) }
          }
        } catch { }
        try {
          Start-Process -FilePath $want -ErrorAction Stop | Out-Null
          return @{ ok = $true; detail = ("Launched " + $want) }
        } catch { }
      }
      return @{ ok = $false; detail = ($want + " isn't installed or couldn't be found on this PC.") }
    }
    "close_application" {
      $names = @()
      if ($Step.close_names) { $names = @($Step.close_names) }
      if (-not $names.Count) { $names = @($target) }
      $closed = @()
      foreach ($n in $names) {
        if (-not $n) { continue }
        $plain = [System.IO.Path]::GetFileNameWithoutExtension([string]$n)
        $procs = Get-Process -Name $plain -ErrorAction SilentlyContinue
        foreach ($p in $procs) {
          $closed += $p.ProcessName
          Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue
        }
      }
      if ($closed.Count) { return @{ ok = $true; detail = ("Closed " + (($closed | Select-Object -Unique) -join ", ")) } }
      return @{ ok = $true; detail = "That application was not running." }
    }
    "open_url" {
      if ($target -notmatch "^https?://") { return @{ ok = $false; detail = "That is not a valid http/https address." } }
      Start-Process -FilePath $target | Out-Null
      return @{ ok = $true; detail = ("Opened " + $target) }
    }
    "open_folder" {
      if (-not (Test-Path -LiteralPath $target)) { return @{ ok = $false; detail = ("That folder does not exist: " + $target) } }
      Start-Process -FilePath "explorer.exe" -ArgumentList @($target) | Out-Null
      return @{ ok = $true; detail = ("Opened " + $target) }
    }
    "set_volume" {
      $pct = 0
      try { $pct = [int]$Step.value } catch { return @{ ok = $false; detail = "Invalid volume value." } }
      $now = Set-JVolume -Percent $pct
      return @{ ok = $true; detail = ("Volume is now " + $now + "%") }
    }
    "mute_volume" {
      [void](Set-JMute -Mute $true)
      return @{ ok = $true; detail = "PC muted" }
    }
    "unmute_volume" {
      [void](Set-JMute -Mute $false)
      return @{ ok = $true; detail = "PC unmuted" }
    }
    "lock_pc" {
      Start-Process -FilePath "rundll32.exe" -ArgumentList @("user32.dll,LockWorkStation") | Out-Null
      return @{ ok = $true; detail = "PC locked" }
    }
    "shutdown" {
      Start-Process -FilePath "shutdown.exe" -ArgumentList @("/s", "/t", "10", "/c", "Shutdown requested via JARVIS") | Out-Null
      return @{ ok = $true; detail = "Windows is shutting down in 10 seconds" }
    }
    "restart" {
      Start-Process -FilePath "shutdown.exe" -ArgumentList @("/r", "/t", "10", "/c", "Restart requested via JARVIS") | Out-Null
      return @{ ok = $true; detail = "Windows is restarting in 10 seconds" }
    }
    "sleep_pc" {
      Start-Process -FilePath "rundll32.exe" -ArgumentList @("powrprof.dll,SetSuspendState", "0,1,0") | Out-Null
      return @{ ok = $true; detail = "PC is going to sleep" }
    }
    "send_wol" {
      $detail = Send-JMagicPacket -Mac $target -Hint ([string]$Step.value)
      return @{ ok = $true; detail = $detail }
    }
    "get_system_status" { return @{ ok = $true; detail = "Telemetry is reported with every heartbeat." } }
    "get_running_apps" { return @{ ok = $true; detail = "Running applications are reported with every heartbeat." } }
    default {
      return @{ ok = $false; detail = ("The agent does not support the action '" + $action + "'.") }
    }
  }
}

function Invoke-JCommand {
  param($Command)
  $id = [string]$Command.id
  if (-not $id) { return }
  if ($script:InFlight.ContainsKey($id)) { return }
  $script:InFlight[$id] = $true
  Write-JLog ("Executing: " + [string]$Command.text) "info"

  $steps = @($Command.steps)
  $results = @()
  $ok = $true
  $failure = ""
  foreach ($step in $steps) {
    $r = $null
    try { $r = Invoke-JStep $step } catch { $r = @{ ok = $false; detail = $_.Exception.Message } }
    $results += @{ action = [string]$step.action; ok = [bool]$r.ok; detail = [string]$r.detail }
    if (-not $r.ok) { $ok = $false; $failure = [string]$r.detail; break }
  }

  $status = "failed"
  if ($ok) { $status = "success" }

  try {
    Invoke-JBackend @{
      action     = "result"
      device_id  = $script:Config.device_id
      token      = $script:Config.token
      command_id = $id
      status     = $status
      result     = @{ steps = $results }
      error      = $failure
    } | Out-Null
  } catch {
    Write-JLog ("Could not report the result: " + $_.Exception.Message) "error"
  }

  if ($ok) { Write-JLog ("Done: " + [string]$Command.text) "success" } else { Write-JLog ("Failed: " + $failure) "error" }
  $script:InFlight.Remove($id)
}

# ------------------------------------------------------------------ registration + heartbeat

function Register-JAgent {
  $code = $script:Code
  if (-not $code -and $PairingCode) { $code = $PairingCode.Trim().ToUpper() }
  if (-not $code) {
    Write-Host ""
    Write-Host "  JARVIS needs a pairing code." -ForegroundColor Yellow
    Write-Host "  Open the JARVIS app on your phone: Devices -> Add device, then paste the code below." -ForegroundColor Yellow
    Write-Host ""
    $code = (Read-Host "  Pairing code").Trim().ToUpper()
  }
  if (-not $code) { return $false }
  $script:Code = $code

  $deviceId = [guid]::NewGuid().ToString()
  $token = New-JToken
  $net = Get-JNetworkProfile
  $role = "pc"
  if ($script:RelayMode) { $role = "relay" }

  $resp = $null
  try {
    $resp = Invoke-JBackend @{
      action       = "register"
      device_id    = $deviceId
      token        = $token
      pairing_code = $code
      role         = $role
      machine      = @{
        hostname      = [string]$env:COMPUTERNAME
        os_version    = [string](Get-CimInstance Win32_OperatingSystem).Caption
        agent_version = $script:AgentVersion
        mac_address   = $net.mac
        lan_broadcast = $net.broadcast
      }
    }
  } catch {
    Write-JLog ("Could not reach the JARVIS server: " + $_.Exception.Message) "error"
    if ($script:ConsoleMode) { Write-Host ("  Could not reach the server: " + $_.Exception.Message) -ForegroundColor Red }
    return $false
  }

  if (-not $resp.ok) {
    $err = [string]$resp.error
    Write-JLog ("Pairing failed: " + $err) "error"
    if ($script:ConsoleMode) {
      Write-Host ("  Pairing failed: " + $err) -ForegroundColor Red
      if ($err -eq "invalid_or_expired_code") { Write-Host "  That code is unknown or expired. Create a fresh one in the app." -ForegroundColor Yellow }
    }
    return $false
  }

  $script:Config = @{
    device_id = $deviceId
    token     = $token
    name      = [string]$resp.device_name
    role      = $role
    server    = $script:Server
    interval  = $Interval
  }
  Write-JConfig $script:Config
  Write-JLog ("Paired as '" + $resp.device_name + "'") "success"
  if ($script:ConsoleMode) { Write-Host ("  Paired. This device now shows as '" + $resp.device_name + "' in the JARVIS app.") -ForegroundColor Green }
  return $true
}

function Invoke-JTick {
  try {
    if (-not $script:Config) { $script:Config = Read-JConfig }
    if (-not $script:Config -or -not $script:Config.device_id -or -not $script:Config.token) {
      [void](Register-JAgent)
      return
    }

    $script:Tick++
    $machine = @{ agent_version = $script:AgentVersion }

    if ($script:Tick -eq 1 -or ($script:Tick % 15 -eq 0)) {
      $net = Get-JNetworkProfile
      $wol = Get-JWolState -Adapters $net.adapters
      $machine.mac_address = $net.mac
      $machine.lan_broadcast = $net.broadcast
      $machine.adapters = @($net.adapters)
      $machine.hostname = [string]$env:COMPUTERNAME
      $machine.os_version = [string](Get-CimInstance Win32_OperatingSystem).Caption
      $machine.wol_ready = [bool]$wol.ready
      $machine.wol_notes = [string]$wol.armed
      if (-not $script:RelayMode) { $machine.installed_apps = @(Get-JInstalledApps) }
    }

    if (-not $script:RelayMode) {
      $full = ($script:Tick % 5 -eq 0)
      $machine.telemetry = Get-JTelemetry -Full:$full
    }

    $resp = Invoke-JBackend @{
      action    = "sync"
      device_id = [string]$script:Config.device_id
      token     = [string]$script:Config.token
      running   = @($script:InFlight.Keys)
      machine   = $machine
    }

    $label = "JARVIS agent - online - " + [string]$script:Config.name
    if ($script:TrayStatus) { $script:TrayStatus.Text = "Status: online - " + [string]$script:Config.name }
    if ($script:TrayIcon) { $script:TrayIcon.Text = $label.Substring(0, [math]::Min(62, $label.Length)) }

    if (-not $resp.ok) {
      Write-JLog ("Server rejected the heartbeat: " + [string]$resp.error) "warn"
      if ([string]$resp.error -eq "unknown_device" -or [string]$resp.error -eq "bad_token") {
        if (Test-Path -LiteralPath $script:ConfigPath) { Remove-Item -LiteralPath $script:ConfigPath -Force }
        $script:Config = $null
        $script:Code = ""
      }
      return
    }

    if ($resp.registry) { $script:Registry = @($resp.registry) }

    if ($resp.remote_control -eq $false) {
      if ($script:TrayStatus) { $script:TrayStatus.Text = "Status: remote control disabled" }
      return
    }

    foreach ($cmd in @($resp.commands)) { Invoke-JCommand $cmd }
  } catch {
    Write-JLog ("Heartbeat error: " + $_.Exception.Message) "warn"
    if ($script:TrayStatus) { $script:TrayStatus.Text = "Status: offline (retrying)" }
    if ($script:TrayIcon) { $script:TrayIcon.Text = "JARVIS agent - offline (retrying)" }
  }
}

# ------------------------------------------------------------------ run modes

function Start-JLoop {
  while ($true) {
    Invoke-JTick
    Start-Sleep -Seconds ([math]::Max(3, $Interval))
  }
}

function Start-JTray {
  Add-Type -AssemblyName System.Windows.Forms
  Add-Type -AssemblyName System.Drawing

  $icon = New-Object System.Windows.Forms.NotifyIcon
  $icon.Icon = [System.Drawing.SystemIcons]::Shield
  $icon.Text = "JARVIS agent - starting"
  $icon.Visible = $true

  $menu = New-Object System.Windows.Forms.ContextMenuStrip
  $statusItem = $menu.Items.Add("Status: starting")
  $statusItem.Enabled = $false
  [void]$menu.Items.Add((New-Object System.Windows.Forms.ToolStripSeparator))
  $openApp = $menu.Items.Add("Open JARVIS command center")
  $openLog = $menu.Items.Add("Open activity log")
  $openCfg = $menu.Items.Add("Open settings file")
  [void]$menu.Items.Add((New-Object System.Windows.Forms.ToolStripSeparator))
  $restart = $menu.Items.Add("Reset pairing")
  $exitItem = $menu.Items.Add("Exit")
  $icon.ContextMenuStrip = $menu

  $openApp.Add_Click({ Start-Process -FilePath $script:Server | Out-Null })
  $openLog.Add_Click({ Start-Process -FilePath "notepad.exe" -ArgumentList @($script:LogPath) | Out-Null })
  $openCfg.Add_Click({ Start-Process -FilePath "notepad.exe" -ArgumentList @($script:ConfigPath) | Out-Null })
  $restart.Add_Click({
    if (Test-Path -LiteralPath $script:ConfigPath) { Remove-Item -LiteralPath $script:ConfigPath -Force }
    $script:Config = $null
    $script:Code = ""
    [void][System.Windows.Forms.MessageBox]::Show("Pairing reset. Restart the agent, then enter a new code from the app.")
  })
  $exitItem.Add_Click({
    if ($script:Timer) { $script:Timer.Stop() }
    $icon.Visible = $false
    [System.Windows.Forms.Application]::Exit()
  })

  $script:TrayIcon = $icon
  $script:TrayStatus = $statusItem

  $timer = New-Object System.Windows.Forms.Timer
  $timer.Interval = [math]::Max(3, $Interval) * 1000
  $timer.Add_Tick({ Invoke-JTick })
  $script:Timer = $timer
  $timer.Start()

  Invoke-JTick
  [System.Windows.Forms.Application]::Run()
}

function Install-JAgent {
  New-Item -ItemType Directory -Force -Path $script:Root | Out-Null
  $source = $PSCommandPath
  if (-not $source) { $source = $MyInvocation.MyCommand.Path }
  if ($source -and ($source -ne $script:SelfPath)) {
    Copy-Item -LiteralPath $source -Destination $script:SelfPath -Force
    Write-Host ("  Copied agent to " + $script:SelfPath) -ForegroundColor DarkGray
  }

  $launchArgs = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $script:SelfPath + '"'
  $created = $false

  try {
    $action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument $launchArgs
    $trigger = New-ScheduledTaskTrigger -AtLogOn
    $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
    Register-ScheduledTask -TaskName "JARVIS Agent" -Action $action -Trigger $trigger -Settings $settings -Force | Out-Null
    $created = $true
    Write-Host "  Autostart: scheduled task 'JARVIS Agent' created (starts at logon)." -ForegroundColor Green
  } catch {
    Write-Host "  Could not create the scheduled task (not running as administrator) - using the Startup folder instead." -ForegroundColor Yellow
  }

  if (-not $created) {
    try {
      $startup = [Environment]::GetFolderPath("Startup")
      $ws = New-Object -ComObject WScript.Shell
      $lnk = $ws.CreateShortcut((Join-Path $startup "JARVIS Agent.lnk"))
      $lnk.TargetPath = "powershell.exe"
      $lnk.Arguments = $launchArgs
      $lnk.WindowStyle = 7
      $lnk.Save()
      $created = $true
      Write-Host "  Autostart: startup shortcut created." -ForegroundColor Green
    } catch {
      Write-Host ("  Autostart could not be configured: " + $_.Exception.Message) -ForegroundColor Red
    }
  }
  return $created
}

function Uninstall-JAgent {
  try { Unregister-ScheduledTask -TaskName "JARVIS Agent" -Confirm:$false -ErrorAction Stop } catch { }
  try {
    $startup = [Environment]::GetFolderPath("Startup")
    $lnk = Join-Path $startup "JARVIS Agent.lnk"
    if (Test-Path -LiteralPath $lnk) { Remove-Item -LiteralPath $lnk -Force }
  } catch { }
  if (Test-Path -LiteralPath $script:ConfigPath) { Remove-Item -LiteralPath $script:ConfigPath -Force }
  Write-Host "  Autostart removed and local pairing data deleted." -ForegroundColor Green
  Write-Host ("  Log kept at " + $script:LogPath) -ForegroundColor DarkGray
}

function Show-JStatus {
  $cfg = Read-JConfig
  if (-not $cfg) {
    Write-Host "  Not paired yet." -ForegroundColor Yellow
    return
  }
  Write-Host ("  Device  : " + $cfg.name) -ForegroundColor Cyan
  Write-Host ("  Role    : " + $cfg.role)
  Write-Host ("  DeviceID: " + $cfg.device_id)
  Write-Host ("  Server  : " + $cfg.server)
  try {
    $net = Get-JNetworkProfile
    $wol = Get-JWolState -Adapters $net.adapters
    if ($net.adapters.Count) { Write-Host ("  Adapter : " + $net.adapters[0].description) }
    Write-Host ("  MAC     : " + $net.mac)
    if ($wol.ready) { Write-Host "  WoL     : configured" -ForegroundColor Green } else { Write-Host "  WoL     : not detected - see the setup guide" -ForegroundColor Yellow }
  } catch { }
  try {
    $resp = Invoke-JBackend @{ action = "sync"; device_id = $cfg.device_id; token = $cfg.token; running = @(); machine = @{} }
    if ($resp.ok) { Write-Host "  Link    : OK - the app sees this device online" -ForegroundColor Green }
    else { Write-Host ("  Link    : server says " + $resp.error) -ForegroundColor Red }
  } catch {
    Write-Host ("  Link    : cannot reach the server - " + $_.Exception.Message) -ForegroundColor Red
  }
}

# ------------------------------------------------------------------ entry

if ($Uninstall.IsPresent) {
  Uninstall-JAgent
  exit 0
}

New-Item -ItemType Directory -Force -Path $script:Root | Out-Null

if ($Server -like "*__JARVIS_SERVER__*") {
  Write-Host ""
  Write-Host "  This script was opened directly instead of being downloaded from your JARVIS app." -ForegroundColor Yellow
  Write-Host "  Open the JARVIS app in your browser, go to Setup, and download the agent there." -ForegroundColor Yellow
  Write-Host "  Or pass the server address yourself:  -Server https://your-app.base44.app" -ForegroundColor Yellow
  Write-Host ""
  exit 1
}

$script:ConsoleMode = -not $Install.IsPresent
Write-JBanner
if ($script:RelayMode) { Write-JLog ("Agent starting (v" + $script:AgentVersion + ", role relay)") "info" }
else { Write-JLog ("Agent starting (v" + $script:AgentVersion + ", role pc)") "info" }

if ($ShowStatus.IsPresent) {
  Show-JStatus
  exit 0
}

if ($Install.IsPresent) {
  [void](Install-JAgent)
  $script:ConsoleMode = $false
}

if ($NoTray.IsPresent -or $Install.IsPresent) {
  Start-JLoop
} else {
  Start-JTray
}
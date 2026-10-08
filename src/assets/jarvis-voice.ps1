<#
  JARVIS VOICE
  ---------------------------------------------------------------
  Hands-free control of YOUR OWN PC: say "Hey JARVIS", then your
  command ("open discord", "set volume to 20", "what's my CPU?").

  This runs ON the PC and uses the Windows microphone and speakers.
  It is a companion to the JARVIS agent:
    1. Pair the PC once:  jarvis-agent.ps1 -PairingCode XXXX
       (or just run JARVIS-Agent from the JARVIS app Setup page)
    2. Start this:        double-click JARVIS-Voice.bat
       Keep both files in the same folder.

  It reuses the agent's pairing, so commands still go through the same
  server-side allowlist and dangerous actions still need your approval
  in the app. Nothing is executed from raw speech.

  Close the window (or say "stop listening") to stop.
#>
[CmdletBinding()]
param(
  [string]$Server = "__JARVIS_SERVER__",
  [int]$ArmSeconds = 10
)

$ErrorActionPreference = "Continue"

$root = Join-Path $env:APPDATA "JARVIS"
$configPath = Join-Path $root "config.json"
$logPath = Join-Path $root "jarvis-voice.log"
$wakePattern = "(?i)^\s*(hey|hi|ok|okay|yo)?\s*jarvis[\s,\.!\-\:]*"
$stopPattern = "(?i)^\s*(stop listening|goodbye jarvis|exit voice|that'?s all)\s*$"
$armedUntil = [datetime]::MinValue

function Write-VLog {
  param([string]$Message, [string]$Level = "info")
  $line = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss") + "  [" + $Level + "]  " + $Message
  try { Add-Content -LiteralPath $logPath -Value $line -Encoding UTF8 } catch { }
  Write-Host ("  " + $line) -ForegroundColor DarkGray
}

Write-Host ""
Write-Host "   JARVIS VOICE" -ForegroundColor Cyan
Write-Host "   say:  Hey JARVIS  ...  open discord" -ForegroundColor DarkGray
Write-Host ""

$config = $null
if (Test-Path -LiteralPath $configPath) {
  try { $config = Get-Content -LiteralPath $configPath -Raw | ConvertFrom-Json } catch { }
}
if (-not $config -or -not $config.device_id -or -not $config.token) {
  Write-Host "  This PC is not paired with JARVIS yet." -ForegroundColor Yellow
  Write-Host "  Run the JARVIS agent once with a pairing code from the app, then start voice mode again." -ForegroundColor Yellow
  Start-Sleep -Seconds 6
  exit 1
}

if (-not $Server -or ($Server -like "*__JARVIS_SERVER__*")) { $Server = [string]$config.server }
if (-not $Server) {
  Write-Host "  No server address found - download this file from the JARVIS app Setup page." -ForegroundColor Red
  Start-Sleep -Seconds 6
  exit 1
}

try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch { }

Add-Type -AssemblyName System.Speech

$recognizer = $null
$synth = $null
try {
  $recognizer = New-Object System.Speech.Recognition.SpeechRecognitionEngine
  $recognizer.LoadGrammar((New-Object System.Speech.Recognition.DictationGrammar))
  $recognizer.SetInputToDefaultAudioDevice()
  $synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
  $synth.Rate = 0
} catch {
  Write-Host ("  Windows speech is unavailable on this PC: " + $_.Exception.Message) -ForegroundColor Red
  Write-VLog ("Speech engine unavailable: " + $_.Exception.Message) "error"
  Start-Sleep -Seconds 6
  exit 1
}

Write-VLog ("Voice mode ready on '" + [string]$config.name + "' - say 'Hey JARVIS'") "success"

function Invoke-JVoiceRequest {
  param([string]$Text)
  $uri = $Server.TrimEnd("/") + "/functions/jarvisAgent"
  $payload = @{
    action    = "voice"
    device_id = [string]$config.device_id
    token     = [string]$config.token
    text      = $Text
  } | ConvertTo-Json -Depth 6 -Compress
  return Invoke-RestMethod -Uri $uri -Method Post -Body $payload -ContentType "application/json" -TimeoutSec 30
}

function Drain-JVoiceAudio {
  # Drop whatever was captured while JARVIS was speaking, so it never hears itself.
  for ($i = 0; $i -lt 12; $i++) {
    $leftover = $null
    try { $leftover = $recognizer.Recognize([TimeSpan]::FromMilliseconds(1)) } catch { return }
    if (-not $leftover) { return }
  }
}

function Say-JVoice {
  param([string]$Text)
  if (-not $Text) { return }
  Write-Host ("  JARVIS: " + $Text) -ForegroundColor Cyan
  try { $synth.Speak($Text) } catch { Write-VLog ("Could not speak: " + $_.Exception.Message) "warn" }
  Drain-JVoiceAudio
}

function Invoke-JVoiceCommand {
  param([string]$Text)
  Write-VLog ("Heard: " + $Text) "info"
  $response = $null
  try {
    $response = Invoke-JVoiceRequest -Text $Text
  } catch {
    Write-VLog ("Server unreachable: " + $_.Exception.Message) "error"
    Say-JVoice "I cannot reach the JARVIS server right now."
    return
  }
  $reply = ""
  if ($response -and $response.reply) { $reply = [string]$response.reply }
  if (-not $reply) { $reply = "Done." }
  Say-JVoice $reply
}

while ($true) {
  $result = $null
  try {
    $result = $recognizer.Recognize([TimeSpan]::FromSeconds(6))
  } catch {
    Write-VLog ("Listening error: " + $_.Exception.Message) "warn"
    Start-Sleep -Seconds 2
    continue
  }
  if (-not $result) { continue }

  $clean = ([string]$result.Text).Trim()
  if (-not $clean) { continue }

  if ($clean -match $stopPattern) {
    Say-JVoice "Standing by. Say Hey JARVIS when you need me."
    Write-VLog "Stopped by voice command" "info"
    break
  }

  if ($clean -match $wakePattern) {
    $rest = (($clean -replace $wakePattern, "")).Trim()
    if ($rest.Length -ge 2) {
      $armedUntil = [datetime]::MinValue
      Invoke-JVoiceCommand -Text $rest
    } else {
      $armedUntil = (Get-Date).AddSeconds($ArmSeconds)
      Say-JVoice "Yes?"
    }
    continue
  }

  if ((Get-Date) -lt $armedUntil) {
    $armedUntil = [datetime]::MinValue
    Invoke-JVoiceCommand -Text $clean
  } else {
    Write-VLog ("Ignored (no wake word): " + $clean) "info"
  }
}

Write-Host "  Voice mode stopped." -ForegroundColor DarkGray
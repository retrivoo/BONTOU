import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Offers the real agent script as a downloadable file, with this app's own
 * server address injected so the downloaded agent talks back to here.
 */
export default function ScriptPanel({ source, filename, label, description, hint }) {
  const [copied, setCopied] = useState(false);

  const code = useMemo(
    () => String(source || '').replace(/__JARVIS_SERVER__/g, window.location.origin),
    [source]
  );

  const download = () => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="hud-panel overflow-hidden">
      <div className="flex items-center justify-between border-b border-jarvis-line px-4 py-2">
        <span className="hud-label">{label}</span>
        <span className="font-mono text-[10px] text-jarvis-dim">
          {filename} · {(code.length / 1024).toFixed(0)} KB
        </span>
      </div>
      <div className="space-y-3 px-4 py-4">
        <p className="text-[12px] leading-relaxed text-jarvis-dim">{description}</p>
        {hint && <p className="text-[11px] leading-relaxed text-jarvis-dim/80">{hint}</p>}
        <div className="flex gap-2">
          <Button onClick={download} className="rounded-[2px] bg-jarvis-accent font-mono text-[10px] tracking-[0.14em] text-jarvis-bg hover:bg-jarvis-accent/85">
            <Download className="mr-1.5 h-3.5 w-3.5" /> DOWNLOAD
          </Button>
          <Button variant="outline" onClick={copy} className="rounded-[2px] border-jarvis-line font-mono text-[10px] tracking-[0.14em]">
            {copied ? <Check className="mr-1.5 h-3.5 w-3.5 text-jarvis-ok" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
            {copied ? 'COPIED' : 'COPY SOURCE'}
          </Button>
        </div>
        <p className="font-mono text-[10px] leading-relaxed text-jarvis-dim/70">
          This copy already points at {window.location.origin}
        </p>
      </div>
    </div>
  );
}
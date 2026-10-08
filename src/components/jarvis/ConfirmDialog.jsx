import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

export default function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onCancel, busy }) {
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onCancel(); }}>
      <DialogContent className="max-w-sm rounded-[2px] border-jarvis-warn/40 bg-jarvis-panel p-0">
        <DialogHeader className="border-b border-jarvis-line px-4 py-3">
          <DialogTitle className="flex items-center gap-2 font-mono text-[12px] tracking-[0.2em] text-jarvis-warn">
            <AlertTriangle className="h-4 w-4" />
            {title}
          </DialogTitle>
          <DialogDescription className="pt-2 text-[13px] leading-relaxed text-jarvis-ink/90">{body}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 px-4 py-3 sm:justify-end">
          <Button
            variant="outline"
            disabled={busy}
            onClick={onCancel}
            className="rounded-[2px] border-jarvis-line bg-transparent font-mono text-[11px] tracking-[0.14em] hover:border-jarvis-dim"
          >
            CANCEL
          </Button>
          <Button
            disabled={busy}
            onClick={onConfirm}
            className="rounded-[2px] bg-jarvis-danger font-mono text-[11px] tracking-[0.14em] text-jarvis-bg hover:bg-jarvis-danger/85"
          >
            {confirmLabel || 'CONFIRM'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Mic, Send, Square, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SUGGESTIONS } from '@/lib/jarvis';

export default function CommandBar({ onSubmit, busy, disabled, micDisabled, speakReplies, onToggleSpeak }) {
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const recognitionRef = useRef(null);

  const SpeechRecognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

  useEffect(() => () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* already stopped */ }
    }
  }, []);

  const submit = (value) => {
    const clean = (value ?? text).trim();
    if (!clean || busy || disabled) return;
    onSubmit(clean, 'text');
    setText('');
  };

  const toggleMic = () => {
    if (!SpeechRecognition) {
      setVoiceError('This browser has no speech recognition — type your command instead.');
      return;
    }
    if (listening) {
      try { recognitionRef.current?.stop(); } catch { /* noop */ }
      setListening(false);
      return;
    }
    setVoiceError('');
    const recognition = new SpeechRecognition();
    recognition.lang = navigator.language || 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setText(transcript);
      onSubmit(transcript, 'voice');
      setText('');
    };
    recognition.onerror = (event) => {
      setListening(false);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') setVoiceError('Microphone permission was denied.');
      else if (event.error !== 'aborted') setVoiceError('Voice input failed — type your command instead.');
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setVoiceError('Voice input could not start.');
    }
  };

  return (
    <div className="space-y-3">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="hud-panel flex items-center gap-2 px-3 py-2.5"
      >
        <span className="font-mono text-[13px] text-jarvis-accent">&gt;</span>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={disabled}
          placeholder={disabled ? 'Pair a PC to start' : 'Type a command…'}
          className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-jarvis-ink placeholder:text-jarvis-dim/60 focus:outline-none disabled:opacity-50"
          aria-label="Command"
        />
        <button
          type="button"
          onClick={toggleMic}
          disabled={disabled || micDisabled}
          title={micDisabled ? 'Hands-free mode is listening for “Hey JARVIS”' : 'Voice command'}
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-[2px] border transition-colors disabled:opacity-40 ${
            listening
              ? 'border-jarvis-accent bg-jarvis-accent/15 text-jarvis-accent pulse-ring'
              : 'border-jarvis-line text-jarvis-dim hover:border-jarvis-accent/50 hover:text-jarvis-accent'
          }`}
        >
          {listening ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
        </button>
        <Button
          type="submit"
          disabled={busy || disabled || !text.trim()}
          className="h-8 w-8 shrink-0 rounded-[2px] bg-jarvis-accent p-0 text-jarvis-bg hover:bg-jarvis-accent/85"
          title="Send"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            disabled={disabled || busy}
            onClick={() => submit(s)}
            className="rounded-[2px] border border-jarvis-line px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] text-jarvis-dim transition-colors hover:border-jarvis-accent/40 hover:text-jarvis-accent disabled:opacity-40"
          >
            {s}
          </button>
        ))}
        <button
          type="button"
          onClick={onToggleSpeak}
          title="Speak replies"
          className={`ml-auto grid h-7 w-7 place-items-center rounded-[2px] border transition-colors ${
            speakReplies ? 'border-jarvis-accent/50 text-jarvis-accent' : 'border-jarvis-line text-jarvis-dim'
          }`}
        >
          {speakReplies ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
        </button>
      </div>

      {listening && (
        <p className="font-mono text-[10px] tracking-[0.16em] text-jarvis-accent">LISTENING…</p>
      )}
      {voiceError && <p className="text-[11px] text-jarvis-warn">{voiceError}</p>}
    </div>
  );
}
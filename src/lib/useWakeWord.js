import { useCallback, useEffect, useRef, useState } from 'react';

const WAKE_KEY = 'jarvis.wakeWord';
const WAKE_RE = /^\s*(hey|hi|ok|okay|yo)?\s*jarvis[\s,.!-]*/i;
const ARM_MS = 10000;

/**
 * Hands-free mode: keeps the microphone open and waits for "Hey JARVIS",
 * then treats what follows as the command. Works in Chrome on Android and
 * desktop browsers that ship the Web Speech API.
 */
export function useWakeWord({ onCommand }) {
  const [supported] = useState(
    () => typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition)
  );
  const [enabled, setEnabled] = useState(() => supported && localStorage.getItem(WAKE_KEY) === '1');
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const armedUntil = useRef(0);
  const commandRef = useRef(onCommand);
  commandRef.current = onCommand;

  const toggle = useCallback(() => {
    setError('');
    setEnabled((prev) => {
      const next = !prev;
      localStorage.setItem(WAKE_KEY, next ? '1' : '0');
      return next;
    });
  }, []);

  useEffect(() => {
    if (!enabled || !supported) {
      setListening(false);
      return undefined;
    }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = navigator.language || 'en-US';
    let stopped = false;

    const handle = (text) => {
      const clean = text.trim();
      if (!clean) return;
      const match = clean.match(WAKE_RE);
      if (match) {
        const rest = clean.slice(match[0].length).trim();
        if (rest.length >= 2) {
          armedUntil.current = 0;
          commandRef.current(rest);
        } else {
          armedUntil.current = Date.now() + ARM_MS;
        }
        return;
      }
      if (Date.now() < armedUntil.current) {
        armedUntil.current = 0;
        commandRef.current(clean);
      }
    };

    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) handle(event.results[i][0]?.transcript || '');
      }
    };
    recognition.onstart = () => setListening(true);
    recognition.onend = () => {
      setListening(false);
      if (stopped) return;
      // Chrome stops the stream after a pause — keep the ear open.
      setTimeout(() => {
        if (stopped) return;
        try {
          recognition.start();
        } catch {
          /* already restarting */
        }
      }, 400);
    };
    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setError('Microphone permission is needed for hands-free mode.');
        setEnabled(false);
        localStorage.setItem(WAKE_KEY, '0');
      } else if (event.error === 'no-speech' || event.error === 'aborted') {
        /* normal in continuous mode */
      } else {
        setError('Hands-free listening failed — use the mic button instead.');
      }
    };

    try {
      recognition.start();
    } catch {
      setError('Hands-free listening could not start.');
    }

    return () => {
      stopped = true;
      try {
        recognition.stop();
      } catch {
        /* already stopped */
      }
    };
  }, [enabled, supported]);

  return { supported, enabled, listening, error, toggle };
}
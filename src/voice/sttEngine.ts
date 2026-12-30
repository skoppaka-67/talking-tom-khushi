export interface STTCallbacks {
  onInterim?: (transcript: string) => void;
  onResult: (transcript: string) => void;
  onStatusChange?: (status: 'listening' | 'paused' | 'denied' | 'unsupported') => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

interface SpeechRecognitionEventLike {
  resultIndex?: number;
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
      isFinal?: boolean;
    };
    length: number;
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}

class STTEngine {
  private recognition: SpeechRecognitionLike | null = null;
  private listening = false;
  private activeSessionId = 0;

  isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as Record<string, unknown>;
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  }

  isListening(): boolean {
    return this.listening;
  }

  start(lang: 'en-IN' | 'te-IN', callbacks: STTCallbacks): boolean {
    if (!this.isSupported()) {
      callbacks.onStatusChange?.('unsupported');
      callbacks.onError?.('unsupported');
      return false;
    }

    this.stop();
    const sessionId = ++this.activeSessionId;

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) return false;

    const rec = new Ctor();
    rec.lang = lang;
    rec.interimResults = true;
    rec.maxAlternatives = 3;
    rec.continuous = false; // Single-utterance + clean auto-restart is most reliable across Chrome & Safari!

    let finalEmitted = false;
    let lastInterim = '';

    rec.onstart = () => {
      if (this.activeSessionId !== sessionId) return;
      this.listening = true;
      callbacks.onStatusChange?.('listening');
    };

    rec.onresult = (event) => {
      if (this.activeSessionId !== sessionId) return;
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex ?? 0; i < event.results.length; i++) {
        const res = event.results[i];
        const text = res?.[0]?.transcript?.trim() ?? '';
        if (!text) continue;
        if (res.isFinal) {
          finalTranscript += (finalTranscript ? ' ' : '') + text;
        } else {
          interimTranscript += (interimTranscript ? ' ' : '') + text;
        }
      }

      if (interimTranscript) {
        lastInterim = interimTranscript;
        callbacks.onInterim?.(interimTranscript);
      }

      if (finalTranscript && !finalEmitted) {
        finalEmitted = true;
        lastInterim = '';
        callbacks.onResult(finalTranscript);
      }
    };

    rec.onerror = (event) => {
      if (this.activeSessionId !== sessionId) return;
      this.listening = false;
      const err = event.error || 'error';
      if (err === 'not-allowed' || err === 'service-not-allowed') {
        callbacks.onStatusChange?.('denied');
      }
      callbacks.onError?.(err);
    };

    rec.onend = () => {
      if (this.activeSessionId !== sessionId) return;
      this.listening = false;
      // Some mobile Safari builds end with an interim transcript but never fire isFinal=true
      if (!finalEmitted && lastInterim.trim().length > 0) {
        finalEmitted = true;
        callbacks.onResult(lastInterim.trim());
      }
      callbacks.onEnd?.();
    };

    this.recognition = rec;
    try {
      rec.start();
      this.listening = true;
      return true;
    } catch {
      this.listening = false;
      callbacks.onError?.('start-failed');
      return false;
    }
  }

  stop(): void {
    this.activeSessionId += 1;
    if (this.recognition) {
      try {
        this.recognition.onstart = null;
        this.recognition.onresult = null;
        this.recognition.onerror = null;
        this.recognition.onend = null;
        if (typeof this.recognition.abort === 'function') {
          this.recognition.abort();
        } else {
          this.recognition.stop();
        }
      } catch {
        // ignore
      }
      this.recognition = null;
    }
    this.listening = false;
  }
}

export const sttEngine = new STTEngine();

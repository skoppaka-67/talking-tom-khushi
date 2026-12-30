export interface STTCallbacks {
  onResult: (transcript: string) => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

interface SpeechRecognitionEventLike {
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
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

class STTEngine {
  private recognition: SpeechRecognitionLike | null = null;
  private listening = false;

  isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as Record<string, unknown>;
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  }

  start(lang: 'en-IN' | 'te-IN', callbacks: STTCallbacks): boolean {
    if (!this.isSupported()) {
      callbacks.onError?.('unsupported');
      return false;
    }

    this.stop();

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) return false;

    const rec = new Ctor();
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    rec.continuous = false;

    let gotResult = false;

    rec.onresult = (event) => {
      const transcripts: string[] = [];
      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        if (res?.[0]?.transcript) {
          transcripts.push(res[0].transcript);
        }
      }
      const combined = transcripts.join(' ').trim();
      if (combined) {
        gotResult = true;
        callbacks.onResult(combined);
      }
    };

    rec.onerror = (event) => {
      this.listening = false;
      callbacks.onError?.(event.error || 'error');
    };

    rec.onend = () => {
      this.listening = false;
      if (!gotResult) {
        callbacks.onEnd?.();
      } else {
        callbacks.onEnd?.();
      }
    };

    this.recognition = rec;
    this.listening = true;
    try {
      rec.start();
      return true;
    } catch {
      this.listening = false;
      callbacks.onError?.('start-failed');
      return false;
    }
  }

  stop(): void {
    if (this.recognition && this.listening) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
    }
    this.listening = false;
  }
}

export const sttEngine = new STTEngine();

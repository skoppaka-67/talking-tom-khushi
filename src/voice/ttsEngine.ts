import type { LanguageMix } from '../store/useGameStore';
import { sfxEngine } from './sfxEngine';

export interface SpeechSegment {
  lang: 'en-IN' | 'te-IN';
  text: string;
}

export interface BilingualUtterance {
  en: string;
  /** Telugu in Telugu script for authentic te-IN TTS pronunciation */
  teScript?: string;
  /** Readable transliteration for speech bubble / parent reference */
  teTranslit?: string;
}

const TELUGU_CHAR_REGEX = /[\u0C00-\u0C7F]/;

/**
 * Splits a mixed English + Telugu Unicode string into sequential language segments
 * so Web Speech Synthesis can use an en-IN voice for English and a te-IN voice for Telugu.
 */
export function splitTenglishSegments(input: string): SpeechSegment[] {
  const trimmed = input.trim();
  if (!trimmed) return [];

  const tokens = trimmed.match(/[\u0C00-\u0C7F]+|[.,!?;:\-—'"()]+|[^\u0C00-\u0C7F.,!?;:\-—'"()]+/g) ?? [];
  const rawSegments: SpeechSegment[] = [];

  for (const token of tokens) {
    const clean = token.trim();
    if (!clean) continue;

    // Pure punctuation attaches to the previous segment if present
    if (/^[.,!?;:\-—'"()]+$/.test(clean)) {
      if (rawSegments.length > 0) {
        rawSegments[rawSegments.length - 1].text += clean;
      }
      continue;
    }

    const lang: 'en-IN' | 'te-IN' = TELUGU_CHAR_REGEX.test(clean) ? 'te-IN' : 'en-IN';
    if (rawSegments.length > 0 && rawSegments[rawSegments.length - 1].lang === lang) {
      rawSegments[rawSegments.length - 1].text += ' ' + clean;
    } else {
      rawSegments.push({ lang, text: clean });
    }
  }

  return rawSegments;
}

/**
 * Builds the speech segments for the currently selected single language:
 * either English only ('english') or Telugu only ('telugu') — never both at once.
 */
export function buildSegmentsForMix(
  utterance: BilingualUtterance,
  mix: LanguageMix
): SpeechSegment[] {
  const enSegs = splitTenglishSegments(utterance.en);
  const teSegs = utterance.teScript ? splitTenglishSegments(utterance.teScript) : [];

  if (mix === 'telugu') {
    return teSegs.length > 0 ? teSegs : enSegs;
  }
  return enSegs;
}

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  mix?: LanguageMix;
  onStart?: () => void;
  onMouthUpdate?: (amount: number) => void;
  onEnd?: () => void;
}

class TTSEngine {
  private voices: SpeechSynthesisVoice[] = [];
  private lipSyncInterval: number | null = null;
  private pendingStartTimer: number | null = null;
  private activeToken = 0;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.loadVoices();
      window.speechSynthesis.onvoiceschanged = () => this.loadVoices();
    }
  }

  loadVoices(): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    this.voices = window.speechSynthesis.getVoices();
    return this.voices;
  }

  getAvailableVoices(): { en: SpeechSynthesisVoice | null; te: SpeechSynthesisVoice | null; all: SpeechSynthesisVoice[] } {
    if (this.voices.length === 0) this.loadVoices();
    return {
      en: this.pickVoice('en-IN'),
      te: this.pickVoice('te-IN'),
      all: this.voices,
    };
  }

  private pickVoice(lang: 'en-IN' | 'te-IN'): SpeechSynthesisVoice | null {
    if (this.voices.length === 0) this.loadVoices();
    const lower = lang.toLowerCase();
    const prefix = lower.split('-')[0];

    // Exact match first (e.g. te-IN or en-IN)
    const exact = this.voices.find((v) => v.lang.toLowerCase() === lower);
    if (exact) return exact;

    // Prefix match (e.g. te or en-US / en-GB)
    const byPrefix = this.voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (byPrefix) return byPrefix;

    return null;
  }

  stop(): void {
    this.activeToken += 1;
    if (this.pendingStartTimer !== null) {
      clearTimeout(this.pendingStartTimer);
      this.pendingStartTimer = null;
    }
    this.stopLipSync();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  private startLipSync(onMouthUpdate?: (amount: number) => void) {
    this.stopLipSync();
    if (!onMouthUpdate) return;
    let phase = 0;
    this.lipSyncInterval = window.setInterval(() => {
      phase += 0.55;
      const open = 0.25 + 0.65 * Math.abs(Math.sin(phase));
      onMouthUpdate(open);
    }, 90);
  }

  private stopLipSync(onMouthUpdate?: (amount: number) => void) {
    if (this.lipSyncInterval !== null) {
      clearInterval(this.lipSyncInterval);
      this.lipSyncInterval = null;
    }
    onMouthUpdate?.(0);
  }

  speak(utterance: BilingualUtterance, options: SpeakOptions = {}): void {
    this.stop();
    const token = this.activeToken;
    const segments = buildSegmentsForMix(utterance, options.mix ?? 'english');

    if (segments.length === 0) {
      options.onEnd?.();
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      options.onStart?.();
      setTimeout(() => {
        if (this.activeToken === token) options.onEnd?.();
      }, 600);
      return;
    }

    const rate = options.rate ?? 0.92;
    const pitch = options.pitch ?? 1.28;

    const speakNext = (index: number) => {
      if (this.activeToken !== token) return;
      if (index >= segments.length) {
        this.stopLipSync(options.onMouthUpdate);
        options.onEnd?.();
        return;
      }

      const seg = segments[index];
      const u = new SpeechSynthesisUtterance(seg.text);
      u.lang = seg.lang;
      u.rate = rate;
      u.pitch = pitch;

      const voice = this.pickVoice(seg.lang);
      if (voice) {
        u.voice = voice;
      } else if (seg.lang === 'te-IN' && utterance.teTranslit) {
        // Fallback if device lacks a Telugu TTS voice: speak readable phonetic transliteration
        u.text = utterance.teTranslit;
        u.lang = 'en-IN';
        const enVoice = this.pickVoice('en-IN');
        if (enVoice) u.voice = enVoice;
      }

      u.onboundary = () => {
        if (this.activeToken === token) {
          options.onMouthUpdate?.(0.9);
        }
      };

      u.onend = () => speakNext(index + 1);
      u.onerror = () => speakNext(index + 1);

      window.speechSynthesis.speak(u);
    };

    const startSpeaking = () => {
      if (this.activeToken !== token) return;
      options.onStart?.();
      this.startLipSync(options.onMouthUpdate);
      speakNext(0);
    };

    const sfxDelay = sfxEngine.getRemainingMs();
    if (sfxDelay > 0) {
      this.pendingStartTimer = window.setTimeout(() => {
        this.pendingStartTimer = null;
        startSpeaking();
      }, sfxDelay + 50);
    } else {
      startSpeaking();
    }
  }
}

export const ttsEngine = new TTSEngine();

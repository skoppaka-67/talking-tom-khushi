import { useGameStore, type ParticleType, type TomMood } from '../store/useGameStore';
import { ttsEngine, type BilingualUtterance } from './ttsEngine';

export function tomSpeak(
  utterance: BilingualUtterance,
  options?: {
    mood?: TomMood;
    particles?: ParticleType;
    onDone?: () => void;
  }
) {
  const state = useGameStore.getState();
  const { languageMix, voiceRate, voicePitch } = state.parentSettings;

  if (options?.mood) {
    state.setTomMood(options.mood);
  }
  if (options?.particles) {
    state.triggerParticles(options.particles);
  }

  if (languageMix === 'telugu' && (utterance.teScript || utterance.teTranslit)) {
    state.setSpeechBubble({
      en: utterance.teScript ?? utterance.teTranslit ?? utterance.en,
      te: utterance.teTranslit,
    });
  } else {
    state.setSpeechBubble({
      en: utterance.en,
    });
  }

  ttsEngine.speak(utterance, {
    mix: languageMix,
    rate: voiceRate,
    pitch: voicePitch,
    onStart: () => {
      useGameStore.getState().setSpeaking(true);
    },
    onMouthUpdate: (amount) => {
      useGameStore.getState().setMouthOpen(amount);
    },
    onEnd: () => {
      const s = useGameStore.getState();
      s.setSpeaking(false);
      s.setMouthOpen(0);
      options?.onDone?.();
    },
  });
}

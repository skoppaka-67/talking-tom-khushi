import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

const memoryFallback = new Map<string, string>();
const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      if (typeof window !== 'undefined' && typeof window.localStorage?.getItem === 'function') {
        return window.localStorage.getItem(name);
      }
    } catch {
      // ignore
    }
    return memoryFallback.get(name) ?? null;
  },
  setItem: (name, value) => {
    try {
      if (typeof window !== 'undefined' && typeof window.localStorage?.setItem === 'function') {
        window.localStorage.setItem(name, value);
        return;
      }
    } catch {
      // ignore
    }
    memoryFallback.set(name, value);
  },
  removeItem: (name) => {
    try {
      if (typeof window !== 'undefined' && typeof window.localStorage?.removeItem === 'function') {
        window.localStorage.removeItem(name);
        return;
      }
    } catch {
      // ignore
    }
    memoryFallback.delete(name);
  },
};

export type RoomId = 'living' | 'kitchen' | 'bathroom' | 'bedroom';
export type MiniGameId = 'none' | 'pattern' | 'oddOneOut' | 'soundSafari' | 'shapeSorter';
export type TomMood =
  | 'happy'
  | 'excited'
  | 'giggle'
  | 'gentle'
  | 'eating'
  | 'spicy'
  | 'sleepy'
  | 'listening'
  | 'proud';
export type ParticleType = 'none' | 'hearts' | 'stars' | 'fire' | 'bubbles' | 'sparkles';
export type LanguageMix = 'english' | 'telugu';
export type LearningFocus = 'auto' | 'counting' | 'colors' | 'animals' | 'logic' | 'hygiene';
export type BathroomStep = 'potty' | 'soap' | 'water' | 'towel' | 'done';
export type MicStatus = 'idle' | 'listening' | 'paused' | 'denied' | 'unsupported';

export interface SpeechBubble {
  en: string;
  te?: string;
}

export interface KitchenChallenge {
  targetFoodId: string;
  targetCount: number;
  fedCount: number;
}

export interface ParentSettings {
  childName: string;
  languageMix: LanguageMix;
  focus: LearningFocus;
  voiceRate: number;
  voicePitch: number;
  sessionLimitMinutes: number; // 0 = unlimited
  soundEffects: boolean;
}

export interface LearningProgress {
  wordsPracticed: string[];
  gamesCompleted: number;
  interactionsCount: number;
  lastPlayedAt: number;
}

export interface GameState {
  room: RoomId;
  activeGame: MiniGameId;
  tomMood: TomMood;
  isSpeaking: boolean;
  mouthOpen: number;
  isListening: boolean;
  alwaysListen: boolean;
  micStatus: MicStatus;
  lastHeard: string | null;
  isEchoMode: boolean;
  isEchoRecording: boolean;
  speechBubble: SpeechBubble | null;
  needs: {
    hunger: number;
    cleanliness: number;
    energy: number;
  };
  stars: number;
  particleType: ParticleType;
  particleTrigger: number;
  recentPokeCount: number;
  lastPokeTime: number;

  // Room-specific interactive state
  kitchenChallenge: KitchenChallenge;
  bathroomStep: BathroomStep;
  bedroomLightsOff: boolean;
  countedStars: number;

  // Parent controls & progress
  parentSettings: ParentSettings;
  progress: LearningProgress;
  sessionStartTime: number;
  isBedtimeWindDown: boolean;

  // Actions
  setRoom: (room: RoomId) => void;
  setActiveGame: (game: MiniGameId) => void;
  setTomMood: (mood: TomMood) => void;
  setSpeaking: (speaking: boolean) => void;
  setMouthOpen: (amount: number) => void;
  setListening: (listening: boolean) => void;
  setAlwaysListen: (enabled: boolean) => void;
  setMicStatus: (status: MicStatus) => void;
  setLastHeard: (text: string | null) => void;
  setEchoMode: (enabled: boolean) => void;
  setEchoRecording: (recording: boolean) => void;
  setSpeechBubble: (bubble: SpeechBubble | null) => void;
  triggerParticles: (type: ParticleType) => void;
  registerPoke: () => { isGentleRedirect: boolean };
  addStars: (count?: number) => void;
  updateNeeds: (delta: Partial<{ hunger: number; cleanliness: number; energy: number }>) => void;
  setKitchenChallenge: (challenge: KitchenChallenge) => void;
  incrementKitchenFed: () => void;
  setBathroomStep: (step: BathroomStep) => void;
  toggleBedroomLights: () => void;
  setBedroomLightsOff: (off: boolean) => void;
  incrementCountedStars: () => void;
  resetCountedStars: () => void;
  recordWordPracticed: (word: string) => void;
  recordGameCompleted: () => void;
  updateParentSettings: (settings: Partial<ParentSettings>) => void;
  setBedtimeWindDown: (active: boolean) => void;
  resetSessionTimer: () => void;
}

const clamp = (val: number, min = 0, max = 100) => Math.max(min, Math.min(max, val));

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      room: 'living',
      activeGame: 'none',
      tomMood: 'happy',
      isSpeaking: false,
      mouthOpen: 0,
      isListening: false,
      alwaysListen: false,
      micStatus: 'idle',
      lastHeard: null,
      isEchoMode: true,
      isEchoRecording: false,
      speechBubble: null,
      needs: {
        hunger: 65,
        cleanliness: 70,
        energy: 80,
      },
      stars: 0,
      particleType: 'none',
      particleTrigger: 0,
      recentPokeCount: 0,
      lastPokeTime: 0,

      kitchenChallenge: {
        targetFoodId: 'apple',
        targetCount: 2,
        fedCount: 0,
      },
      bathroomStep: 'potty',
      bedroomLightsOff: false,
      countedStars: 0,

      parentSettings: {
        childName: 'Khushi',
        languageMix: 'english',
        focus: 'auto',
        voiceRate: 0.92,
        voicePitch: 1.28,
        sessionLimitMinutes: 15,
        soundEffects: true,
      },
      progress: {
        wordsPracticed: [],
        gamesCompleted: 0,
        interactionsCount: 0,
        lastPlayedAt: Date.now(),
      },
      sessionStartTime: Date.now(),
      isBedtimeWindDown: false,

      setRoom: (room) =>
        set((state) => ({
          room,
          activeGame: 'none',
          tomMood: room === 'bedroom' && state.bedroomLightsOff ? 'sleepy' : 'happy',
        })),

      setActiveGame: (activeGame) => set({ activeGame }),

      setTomMood: (tomMood) => set({ tomMood }),

      setSpeaking: (isSpeaking) =>
        set((state) => ({
          isSpeaking,
          mouthOpen: isSpeaking ? state.mouthOpen : 0,
        })),

      setMouthOpen: (mouthOpen) => set({ mouthOpen: Math.max(0, Math.min(1, mouthOpen)) }),

      setListening: (isListening) =>
        set((state) => ({
          isListening,
          tomMood: isListening ? 'listening' : state.tomMood === 'listening' ? 'happy' : state.tomMood,
        })),

      setAlwaysListen: (alwaysListen) => set({ alwaysListen }),

      setMicStatus: (micStatus) => set({ micStatus }),

      setLastHeard: (lastHeard) => set({ lastHeard }),

      setEchoMode: (isEchoMode) => set({ isEchoMode }),

      setEchoRecording: (isEchoRecording) => set({ isEchoRecording }),

      setSpeechBubble: (speechBubble) => set({ speechBubble }),

      triggerParticles: (particleType) =>
        set((state) => ({
          particleType,
          particleTrigger: state.particleTrigger + 1,
        })),

      registerPoke: () => {
        const now = Date.now();
        const { lastPokeTime, recentPokeCount } = get();
        const withinWindow = now - lastPokeTime < 2200;
        const nextCount = withinWindow ? recentPokeCount + 1 : 1;
        set({
          recentPokeCount: nextCount,
          lastPokeTime: now,
          progress: {
            ...get().progress,
            interactionsCount: get().progress.interactionsCount + 1,
            lastPlayedAt: now,
          },
        });
        return { isGentleRedirect: nextCount >= 3 };
      },

      addStars: (count = 1) =>
        set((state) => ({
          stars: state.stars + count,
          particleType: 'stars',
          particleTrigger: state.particleTrigger + 1,
        })),

      updateNeeds: (delta) =>
        set((state) => ({
          needs: {
            hunger: clamp(state.needs.hunger + (delta.hunger ?? 0)),
            cleanliness: clamp(state.needs.cleanliness + (delta.cleanliness ?? 0)),
            energy: clamp(state.needs.energy + (delta.energy ?? 0)),
          },
        })),

      setKitchenChallenge: (kitchenChallenge) => set({ kitchenChallenge }),

      incrementKitchenFed: () =>
        set((state) => ({
          kitchenChallenge: {
            ...state.kitchenChallenge,
            fedCount: Math.min(state.kitchenChallenge.targetCount, state.kitchenChallenge.fedCount + 1),
          },
        })),

      setBathroomStep: (bathroomStep) => set({ bathroomStep }),

      toggleBedroomLights: () =>
        set((state) => {
          const nextOff = !state.bedroomLightsOff;
          return {
            bedroomLightsOff: nextOff,
            tomMood: nextOff ? 'sleepy' : 'happy',
          };
        }),

      setBedroomLightsOff: (bedroomLightsOff) =>
        set({
          bedroomLightsOff,
          tomMood: bedroomLightsOff ? 'sleepy' : 'happy',
        }),

      incrementCountedStars: () =>
        set((state) => ({
          countedStars: Math.min(5, state.countedStars + 1),
        })),

      resetCountedStars: () => set({ countedStars: 0 }),

      recordWordPracticed: (word) =>
        set((state) => {
          const normalized = word.trim();
          if (!normalized) return state;
          const exists = state.progress.wordsPracticed.includes(normalized);
          const nextWords = exists
            ? state.progress.wordsPracticed
            : [...state.progress.wordsPracticed.slice(-49), normalized];
          return {
            progress: {
              ...state.progress,
              wordsPracticed: nextWords,
              interactionsCount: state.progress.interactionsCount + 1,
              lastPlayedAt: Date.now(),
            },
          };
        }),

      recordGameCompleted: () =>
        set((state) => ({
          progress: {
            ...state.progress,
            gamesCompleted: state.progress.gamesCompleted + 1,
            lastPlayedAt: Date.now(),
          },
        })),

      updateParentSettings: (partial) =>
        set((state) => ({
          parentSettings: { ...state.parentSettings, ...partial },
        })),

      setBedtimeWindDown: (isBedtimeWindDown) =>
        set({
          isBedtimeWindDown,
          tomMood: isBedtimeWindDown ? 'sleepy' : 'happy',
        }),

      resetSessionTimer: () =>
        set({
          sessionStartTime: Date.now(),
          isBedtimeWindDown: false,
        }),
    }),
    {
      name: 'talking-tom-bilingual-v2',
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        stars: state.stars,
        needs: state.needs,
        parentSettings: state.parentSettings,
        progress: state.progress,
      }),
    }
  )
);

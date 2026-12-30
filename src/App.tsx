import { useEffect, useState } from 'react';
import { GameCanvas } from './scene/GameCanvas';
import { RoomNavBar } from './components/RoomNavBar';
import { VoiceControls } from './components/VoiceControls';
import { RoomActivityOverlay } from './components/RoomActivityOverlay';
import { ParentDashboard } from './components/ParentDashboard';
import { PatternTrain } from './games/PatternTrain';
import { OddOneOut } from './games/OddOneOut';
import { SoundSafari } from './games/SoundSafari';
import { ShapeSorter } from './games/ShapeSorter';
import { useGameStore } from './store/useGameStore';
import { tomSpeak } from './voice/speakHelper';
import { sfxEngine } from './voice/sfxEngine';

export function App() {
  const [started, setStarted] = useState(false);

  const stars = useGameStore((s) => s.stars);
  const speechBubble = useGameStore((s) => s.speechBubble);
  const activeGame = useGameStore((s) => s.activeGame);
  const sessionStartTime = useGameStore((s) => s.sessionStartTime);
  const sessionLimitMinutes = useGameStore((s) => s.parentSettings.sessionLimitMinutes);
  const soundEffects = useGameStore((s) => s.parentSettings.soundEffects);
  const languageMix = useGameStore((s) => s.parentSettings.languageMix);
  const childName = useGameStore((s) => s.parentSettings.childName) || 'Khushi';
  const childNameTe = childName.toLowerCase() === 'khushi' ? 'ఖుషి' : childName;
  const updateParentSettings = useGameStore((s) => s.updateParentSettings);
  const isBedtimeWindDown = useGameStore((s) => s.isBedtimeWindDown);
  const setBedtimeWindDown = useGameStore((s) => s.setBedtimeWindDown);
  const resetSessionTimer = useGameStore((s) => s.resetSessionTimer);

  useEffect(() => {
    sfxEngine.enabled = soundEffects;
  }, [soundEffects]);

  // Gentle screen-time monitor
  useEffect(() => {
    if (!started || sessionLimitMinutes <= 0) return;
    const id = window.setInterval(() => {
      const elapsedMin = (Date.now() - sessionStartTime) / 60000;
      if (elapsedMin >= sessionLimitMinutes && !useGameStore.getState().isBedtimeWindDown) {
        setBedtimeWindDown(true);
        tomSpeak(
          {
            en: `Yaaawn! Tom is getting sleepy, ${childName}! Goodnight, let us play again tomorrow!`,
            teScript: `${childNameTe}, టామ్ కు నిద్ర వస్తోంది! శుభరాత్రి, మళ్ళీ రేపు ఆడుకుందాం!`,
            teTranslit: `${childName}, Tom ku nidra vastōndi! Śubharātri, maḷḷī rēpu āḍukundām!`,
          },
          { mood: 'sleepy', particles: 'stars' }
        );
      }
    }, 15000);
    return () => clearInterval(id);
  }, [started, sessionLimitMinutes, sessionStartTime, setBedtimeWindDown]);

  const handleStart = () => {
    setStarted(true);
    // Warm up microphone permission inside this direct user tap so always-on listening works seamlessly on iPad/Safari/Chrome
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => stream.getTracks().forEach((t) => t.stop()))
        .catch(() => {
          useGameStore.getState().setMicStatus('denied');
        });
    }
    sfxEngine.playStarChime();
    tomSpeak(
      {
        en: `Hello ${childName}! I am Tom! Tap my nose, feed me fruits, or talk to me!`,
        teScript: `నమస్తే ${childNameTe}! నేను టామ్! మనం కలిసి ఆడుకుందామా?`,
        teTranslit: `Namastē ${childName}! Nēnu Tom! Manam kalisi āḍukundāmā?`,
      },
      { mood: 'excited', particles: 'hearts' }
    );
  };

  return (
    <main className="relative w-full h-full overflow-hidden">
      {/* 3D Interactive World */}
      <GameCanvas />

      {/* Top Left Star Counter + Quick Language Switcher */}
      <div className="fixed top-3 left-3 z-20 flex items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1.5 shadow-md backdrop-blur-md border-2 border-amber-200">
          <span className="text-xl leading-none">⭐</span>
          <span className="text-base font-black text-amber-600">{stars}</span>
        </div>

        <div className="flex items-center rounded-full bg-white/85 p-0.5 shadow-md backdrop-blur-md border-2 border-indigo-200">
          <button
            onClick={() => {
              sfxEngine.playPop();
              updateParentSettings({ languageMix: 'english' });
              if (started) {
                tomSpeak(
                  { en: 'English mode! Let us play!', teScript: 'తెలుగు మోడ్! ఆడుకుందామా?' },
                  { mood: 'happy' }
                );
              }
            }}
            className={`px-2.5 py-1 rounded-full text-xs font-extrabold transition-colors ${
              languageMix === 'english' ? 'bg-indigo-600 text-white' : 'text-slate-600'
            }`}
          >
            EN
          </button>
          <button
            onClick={() => {
              sfxEngine.playPop();
              updateParentSettings({ languageMix: 'telugu' });
              if (started) {
                tomSpeak(
                  {
                    en: 'Telugu mode!',
                    teScript: 'తెలుగులో మాట్లాడుకుందాం! హలో చిట్టి తల్లి!',
                    teTranslit: 'Telugulō māṭlāḍukundām! Hello chiṭṭi talli!',
                  },
                  { mood: 'excited' }
                );
              }
            }}
            className={`px-2.5 py-1 rounded-full text-xs font-extrabold transition-colors ${
              languageMix === 'telugu' ? 'bg-indigo-600 text-white' : 'text-slate-600'
            }`}
          >
            తెలుగు
          </button>
        </div>
      </div>

      {/* Top Speech Bubble */}
      {started && speechBubble && (
        <div className="fixed top-3 inset-x-16 z-20 mx-auto max-w-sm pointer-events-none">
          <div className="rounded-2xl bg-white/90 px-4 py-2.5 shadow-lg backdrop-blur-md border-2 border-indigo-100 text-center">
            <p className="text-sm font-extrabold text-slate-800 leading-snug">{speechBubble.en}</p>
            {speechBubble.te && (
              <p className="text-xs font-bold text-indigo-600 mt-0.5 leading-snug">{speechBubble.te}</p>
            )}
          </div>
        </div>
      )}

      {/* Parent Zone Button + Modal */}
      <ParentDashboard />

      {/* Interactive Controls when started */}
      {started && (
        <>
          <VoiceControls />
          <RoomActivityOverlay />
          <RoomNavBar />

          {/* Brain-Growth Mini-Games */}
          {activeGame === 'pattern' && <PatternTrain />}
          {activeGame === 'oddOneOut' && <OddOneOut />}
          {activeGame === 'soundSafari' && <SoundSafari />}
          {activeGame === 'shapeSorter' && <ShapeSorter />}
        </>
      )}

      {/* Friendly First-Tap Welcome Overlay (unlocks mobile/iPad Web Audio & Speech) */}
      {!started && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-end pb-16 bg-gradient-to-t from-indigo-950/60 via-transparent to-transparent">
          <button
            onClick={handleStart}
            className="rounded-full bg-gradient-to-b from-amber-300 to-orange-500 px-10 py-5 text-2xl font-black text-white shadow-2xl border-4 border-white active:scale-95 transition-transform animate-float-slow"
          >
            👋 Say Hi to Tom, {childName}!
          </button>
          <p className="mt-3 text-sm font-bold text-white drop-shadow">
            English + Telugu 3D Learning Companion
          </p>
        </div>
      )}

      {/* Gentle Bedtime Wind-Down Overlay */}
      {isBedtimeWindDown && (
        <div className="fixed inset-0 z-40 bg-indigo-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center text-white">
          <div className="text-7xl mb-4 animate-float-slow">🌙✨</div>
          <h2 className="text-3xl font-black mb-2">Goodnight! శుభరాత్రి!</h2>
          <p className="text-indigo-200 max-w-xs mb-6 font-semibold">
            Tom is sleepy now. You earned ⭐ {stars} stars today! See you tomorrow!
          </p>
          <button
            onClick={resetSessionTimer}
            className="rounded-full bg-white/15 px-5 py-2 text-xs font-bold text-indigo-200 hover:bg-white/25"
          >
            Parent: Add More Playtime
          </button>
        </div>
      )}
    </main>
  );
}

export default App;

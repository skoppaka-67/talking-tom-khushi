import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Repeat } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { sttEngine } from '../voice/sttEngine';
import { echoEngine, type EchoState } from '../voice/echoEngine';
import { localBrain } from '../brain/localBrain';
import { tomSpeak } from '../voice/speakHelper';
import { ttsEngine } from '../voice/ttsEngine';
import { sfxEngine } from '../voice/sfxEngine';

export function VoiceControls() {
  const isListening = useGameStore((s) => s.isListening);
  const alwaysListen = useGameStore((s) => s.alwaysListen);
  const micStatus = useGameStore((s) => s.micStatus);
  const lastHeard = useGameStore((s) => s.lastHeard);
  const isSpeaking = useGameStore((s) => s.isSpeaking);
  const isEchoMode = useGameStore((s) => s.isEchoMode);
  const languageMix = useGameStore((s) => s.parentSettings.languageMix);

  const setListening = useGameStore((s) => s.setListening);
  const setAlwaysListen = useGameStore((s) => s.setAlwaysListen);
  const setEchoMode = useGameStore((s) => s.setEchoMode);
  const setMicStatus = useGameStore((s) => s.setMicStatus);
  const setLastHeard = useGameStore((s) => s.setLastHeard);
  const setEchoRecording = useGameStore((s) => s.setEchoRecording);
  const setSpeaking = useGameStore((s) => s.setSpeaking);
  const setMouthOpen = useGameStore((s) => s.setMouthOpen);
  const setTomMood = useGameStore((s) => s.setTomMood);
  const addStars = useGameStore((s) => s.addStars);
  const recordWordPracticed = useGameStore((s) => s.recordWordPracticed);

  const [echoState, setEchoState] = useState<EchoState>('idle');
  const [micLevel, setMicLevel] = useState(0);

  const restartTimerRef = useRef<number | null>(null);
  const heardClearTimerRef = useRef<number | null>(null);

  // 1. Continuous Hands-Free Echo Mode (Pure Web Audio VAD — works on all browsers!)
  useEffect(() => {
    if (!isEchoMode) {
      echoEngine.stopHandsFree();
      setEchoState('idle');
      setEchoRecording(false);
      setMicLevel(0);
      return;
    }

    let cancelled = false;
    void echoEngine.startHandsFree({
      onStateChange: (next) => {
        if (cancelled) return;
        setEchoState(next);
        setEchoRecording(next === 'recording');
        if (next === 'recording') {
          setTomMood('listening');
        } else if (next === 'playing') {
          setTomMood('giggle');
        } else if (next === 'listening') {
          setTomMood('happy');
        }
      },
      onLevel: (lvl) => {
        if (!cancelled) setMicLevel(lvl);
      },
      onMouthUpdate: (amt) => {
        if (!cancelled) setMouthOpen(amt);
      },
      onError: (err) => {
        if (cancelled) return;
        setEchoMode(false);
        if (err === 'mic-denied') {
          setMicStatus('denied');
        } else {
          setMicStatus('unsupported');
        }
      },
    });

    return () => {
      cancelled = true;
      echoEngine.stopHandsFree();
    };
  }, [isEchoMode, setEchoMode, setEchoRecording, setMicStatus, setMouthOpen, setTomMood]);

  // Pause Hands-Free Echo whenever Tom is speaking via TTS so Tom never echoes himself!
  useEffect(() => {
    if (isEchoMode) {
      echoEngine.setPaused(isSpeaking);
    }
  }, [isEchoMode, isSpeaking]);

  // 2. Smart Bilingual Q&A Mode (SpeechRecognition — mutually exclusive with Echo Mode)
  useEffect(() => {
    const clearRestart = () => {
      if (restartTimerRef.current !== null) {
        clearTimeout(restartTimerRef.current);
        restartTimerRef.current = null;
      }
    };

    if (!alwaysListen || isEchoMode || isSpeaking) {
      clearRestart();
      sttEngine.stop();
      setListening(false);
      return;
    }

    if (!sttEngine.isSupported()) {
      setMicStatus('unsupported');
      setAlwaysListen(false);
      return;
    }

    const listenLang = languageMix === 'telugu' ? 'te-IN' : 'en-IN';
    let cancelled = false;

    const startLoop = () => {
      if (cancelled) return;
      const state = useGameStore.getState();
      if (!state.alwaysListen || state.isEchoMode || state.isSpeaking) return;

      sttEngine.start(listenLang, {
        onStatusChange: (status) => {
          if (cancelled) return;
          setMicStatus(status);
          setListening(status === 'listening');
        },
        onInterim: (text) => {
          if (cancelled) return;
          setLastHeard(text);
        },
        onResult: (transcript) => {
          if (cancelled) return;
          setListening(false);
          setLastHeard(transcript);
          if (heardClearTimerRef.current) clearTimeout(heardClearTimerRef.current);
          heardClearTimerRef.current = window.setTimeout(() => {
            setLastHeard(null);
          }, 3500);

          const currentState = useGameStore.getState();
          const reply = localBrain.respond(transcript, {
            room: currentState.room,
            childName: currentState.parentSettings.childName || 'Khushi',
          });
          if (reply.wordTag) recordWordPracticed(reply.wordTag);
          if (reply.starReward) addStars(reply.starReward);
          tomSpeak(reply.utterance, {
            mood: reply.mood,
            particles: reply.particles,
          });
        },
        onError: (reason) => {
          if (cancelled) return;
          setListening(false);
          if (reason === 'not-allowed' || reason === 'service-not-allowed') {
            setMicStatus('denied');
            setAlwaysListen(false);
            return;
          }
          clearRestart();
          const delay = reason === 'no-speech' ? 350 : 1200;
          restartTimerRef.current = window.setTimeout(startLoop, delay);
        },
        onEnd: () => {
          if (cancelled) return;
          setListening(false);
          const s = useGameStore.getState();
          if (s.alwaysListen && !s.isEchoMode && !s.isSpeaking && s.micStatus !== 'denied') {
            clearRestart();
            restartTimerRef.current = window.setTimeout(startLoop, 350);
          }
        },
      });
    };

    restartTimerRef.current = window.setTimeout(startLoop, 420);

    return () => {
      cancelled = true;
      clearRestart();
      sttEngine.stop();
    };
  }, [
    alwaysListen,
    isEchoMode,
    isSpeaking,
    languageMix,
    setListening,
    setMicStatus,
    setAlwaysListen,
    setLastHeard,
    addStars,
    recordWordPracticed,
  ]);

  const handleToggleEcho = () => {
    sfxEngine.playPop();
    if (isEchoMode) {
      setEchoMode(false);
      setMicStatus('paused');
    } else {
      ttsEngine.stop();
      setSpeaking(false);
      setAlwaysListen(false);
      setMicStatus('idle');
      setEchoMode(true);
    }
  };

  const handleToggleSmartTalk = () => {
    sfxEngine.playPop();
    if (alwaysListen) {
      setAlwaysListen(false);
      sttEngine.stop();
      setListening(false);
      setMicStatus('paused');
    } else {
      ttsEngine.stop();
      setSpeaking(false);
      setEchoMode(false);
      setMicStatus('idle');
      setAlwaysListen(true);
    }
  };

  const echoLabel = !isEchoMode
    ? 'Echo Off'
    : echoState === 'recording'
      ? 'Hearing!'
      : echoState === 'playing'
        ? 'Talking!'
        : echoState === 'paused'
          ? 'Wait...'
          : 'Echo On';

  return (
    <>
      {/* Live Status / Heard Pill */}
      {(lastHeard || echoState === 'recording' || micStatus === 'denied' || micStatus === 'unsupported') && (
        <div className="fixed top-20 inset-x-12 z-20 mx-auto max-w-xs flex justify-center pointer-events-none">
          {echoState === 'recording' ? (
            <div className="rounded-full bg-amber-500/95 text-white px-4 py-1 text-xs font-extrabold shadow-md flex items-center gap-2">
              <span>🎤 Tom is listening...</span>
              <span
                className="inline-block h-2 rounded-full bg-white transition-all"
                style={{ width: `${Math.max(8, Math.round(micLevel * 36))}px` }}
              />
            </div>
          ) : lastHeard ? (
            <div className="rounded-full bg-emerald-600/90 text-white px-3.5 py-1 text-xs font-bold shadow-md backdrop-blur-sm">
              🎤 &ldquo;{lastHeard}&rdquo;
            </div>
          ) : micStatus === 'denied' ? (
            <div className="rounded-full bg-rose-600/95 text-white px-3.5 py-1 text-xs font-bold shadow-md">
              🎤 Please allow Microphone permission in your browser
            </div>
          ) : (
            <div className="rounded-full bg-amber-600/95 text-white px-3.5 py-1 text-xs font-bold shadow-md">
              🎤 Voice chat unavailable — tap Echo On!
            </div>
          )}
        </div>
      )}

      <div className="fixed right-3 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-3">
        {/* Hands-Free Continuous Echo Toggle (ON/OFF) */}
        <button
          onClick={handleToggleEcho}
          className={`relative w-16 h-16 rounded-full flex flex-col items-center justify-center shadow-xl border-4 border-white transition-transform active:scale-90 ${
            isEchoMode
              ? echoState === 'recording'
                ? 'bg-rose-500 text-white scale-110'
                : 'bg-gradient-to-b from-amber-400 to-orange-500 text-white scale-105'
              : 'bg-slate-400 text-white'
          }`}
          aria-label={isEchoMode ? 'Turn Hands-Free Echo Off' : 'Turn Hands-Free Echo On'}
          aria-pressed={isEchoMode}
          title="Toggle continuous hands-free Talking Tom echo"
        >
          {isEchoMode && (echoState === 'listening' || echoState === 'recording') && (
            <span
              className={`absolute inset-0 rounded-full animate-pulse-ring pointer-events-none ${
                echoState === 'recording' ? 'bg-rose-400' : 'bg-amber-300'
              }`}
            />
          )}
          <Repeat className="w-6 h-6" />
          <span className="text-[9px] font-extrabold leading-none mt-1">{echoLabel}</span>
        </button>

        {/* Smart Q&A Voice Mode Toggle (ON/OFF) */}
        <button
          onClick={handleToggleSmartTalk}
          className={`relative w-14 h-14 mx-auto rounded-full flex flex-col items-center justify-center shadow-lg border-3 border-white transition-transform active:scale-90 ${
            alwaysListen
              ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white scale-105'
              : 'bg-slate-400/90 text-white'
          }`}
          aria-label={alwaysListen ? 'Turn Smart Talk Off' : 'Turn Smart Talk On'}
          aria-pressed={alwaysListen}
          title="Toggle smart English/Telugu Q&A mode"
        >
          {alwaysListen && isListening && (
            <span className="absolute inset-0 rounded-full bg-emerald-400 animate-pulse-ring pointer-events-none" />
          )}
          {alwaysListen ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          <span className="text-[9px] font-extrabold leading-none mt-0.5">
            {alwaysListen ? 'Talk On' : 'Talk Off'}
          </span>
        </button>
      </div>
    </>
  );
}

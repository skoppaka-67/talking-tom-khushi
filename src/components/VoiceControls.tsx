import { useEffect, useRef } from 'react';
import { Mic, MicOff, Repeat } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { sttEngine } from '../voice/sttEngine';
import { echoEngine } from '../voice/echoEngine';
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
  const isEchoRecording = useGameStore((s) => s.isEchoRecording);
  const room = useGameStore((s) => s.room);
  const languageMix = useGameStore((s) => s.parentSettings.languageMix);
  const childName = useGameStore((s) => s.parentSettings.childName) || 'Khushi';

  const setListening = useGameStore((s) => s.setListening);
  const setAlwaysListen = useGameStore((s) => s.setAlwaysListen);
  const setMicStatus = useGameStore((s) => s.setMicStatus);
  const setLastHeard = useGameStore((s) => s.setLastHeard);
  const setEchoRecording = useGameStore((s) => s.setEchoRecording);
  const setSpeaking = useGameStore((s) => s.setSpeaking);
  const setMouthOpen = useGameStore((s) => s.setMouthOpen);
  const setTomMood = useGameStore((s) => s.setTomMood);
  const addStars = useGameStore((s) => s.addStars);
  const recordWordPracticed = useGameStore((s) => s.recordWordPracticed);

  const restartTimerRef = useRef<number | null>(null);
  const heardClearTimerRef = useRef<number | null>(null);

  // Hands-free Always-Listening Loop:
  // Automatically listens whenever Tom is NOT speaking or echoing,
  // pauses cleanly while Tom talks (no self-echo!), and resumes right after Tom finishes.
  useEffect(() => {
    const clearRestart = () => {
      if (restartTimerRef.current !== null) {
        clearTimeout(restartTimerRef.current);
        restartTimerRef.current = null;
      }
    };

    if (!alwaysListen || isSpeaking || isEchoRecording) {
      clearRestart();
      sttEngine.stop();
      setListening(false);
      if (!alwaysListen) {
        setMicStatus('paused');
      }
      return;
    }

    if (!sttEngine.isSupported()) {
      setMicStatus('unsupported');
      return;
    }

    const listenLang = languageMix === 'telugu' ? 'te-IN' : 'en-IN';
    let cancelled = false;

    const startLoop = () => {
      if (cancelled) return;
      const state = useGameStore.getState();
      if (!state.alwaysListen || state.isSpeaking || state.isEchoRecording) return;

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
          // Transient error (no-speech, aborted, network) -> gently restart
          clearRestart();
          const delay = reason === 'no-speech' ? 350 : 1200;
          restartTimerRef.current = window.setTimeout(startLoop, delay);
        },
        onEnd: () => {
          if (cancelled) return;
          setListening(false);
          const s = useGameStore.getState();
          if (s.alwaysListen && !s.isSpeaking && !s.isEchoRecording && s.micStatus !== 'denied') {
            clearRestart();
            restartTimerRef.current = window.setTimeout(startLoop, 350);
          }
        },
      });
    };

    // Short settle delay after Tom finishes speaking so his tail audio never triggers the mic
    restartTimerRef.current = window.setTimeout(startLoop, 420);

    return () => {
      cancelled = true;
      clearRestart();
      sttEngine.stop();
    };
  }, [
    alwaysListen,
    isSpeaking,
    isEchoRecording,
    languageMix,
    setListening,
    setMicStatus,
    setAlwaysListen,
    setLastHeard,
    addStars,
    recordWordPracticed,
  ]);

  const handleToggleAlwaysListen = () => {
    sfxEngine.playPop();
    if (alwaysListen) {
      setAlwaysListen(false);
      sttEngine.stop();
      setListening(false);
      setMicStatus('paused');
    } else {
      // Interrupt Tom if currently speaking so he immediately listens to Khushi!
      ttsEngine.stop();
      setSpeaking(false);
      setMicStatus('idle');
      setAlwaysListen(true);
    }
  };

  const handleSillyEcho = () => {
    if (isEchoRecording) {
      echoEngine.stop();
      setEchoRecording(false);
      return;
    }

    sfxEngine.playPop();
    ttsEngine.stop();
    sttEngine.stop();
    setListening(false);

    echoEngine.recordAndEcho({
      durationMs: 3000,
      onRecordingStart: () => {
        setEchoRecording(true);
        setTomMood('listening');
      },
      onPlaybackStart: () => {
        setEchoRecording(false);
        setSpeaking(true);
        setTomMood('giggle');
      },
      onMouthUpdate: (amt) => setMouthOpen(amt),
      onComplete: () => {
        setSpeaking(false);
        setMouthOpen(0);
        setTomMood('happy');
      },
      onError: () => {
        setEchoRecording(false);
        setSpeaking(false);
        tomSpeak(
          {
            en: `Allow microphone permission so I can repeat your funny voice, ${childName}!`,
            teScript: `మైక్ ఆన్ చెయ్యి ${childName}, నేను నీలాగే మాట్లాడతాను!`,
            teTranslit: `Mic on cheyyi ${childName}, nēnu nīlāgē māṭlāḍatānu!`,
          },
          { mood: 'happy' }
        );
      },
    });
  };

  return (
    <>
      {/* Live "Heard" / Mic Status Pill */}
      {(lastHeard || micStatus === 'denied' || micStatus === 'unsupported') && (
        <div className="fixed top-20 inset-x-12 z-20 mx-auto max-w-xs flex justify-center pointer-events-none">
          {lastHeard ? (
            <div className="rounded-full bg-emerald-600/90 text-white px-3.5 py-1 text-xs font-bold shadow-md backdrop-blur-sm">
              🎤 &ldquo;{lastHeard}&rdquo;
            </div>
          ) : micStatus === 'denied' ? (
            <div className="rounded-full bg-rose-600/95 text-white px-3.5 py-1 text-xs font-bold shadow-md">
              🎤 Please allow Microphone permission in your browser
            </div>
          ) : (
            <div className="rounded-full bg-amber-600/95 text-white px-3.5 py-1 text-xs font-bold shadow-md">
              🎤 Use Chrome or Safari for live voice chat
            </div>
          )}
        </div>
      )}

      <div className="fixed right-3 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-3">
        {/* Always-On Listening Toggle */}
        <button
          onClick={handleToggleAlwaysListen}
          className={`relative w-16 h-16 rounded-full flex flex-col items-center justify-center shadow-xl border-4 border-white transition-transform active:scale-90 ${
            alwaysListen && isListening
              ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white scale-105'
              : alwaysListen
                ? 'bg-gradient-to-b from-teal-400 to-emerald-500 text-white'
                : 'bg-slate-400 text-white'
          }`}
          aria-label={alwaysListen ? 'Always listening active' : 'Turn microphone on'}
          title={alwaysListen ? 'Tom is always listening (tap to pause)' : 'Tap to let Tom hear you'}
        >
          {alwaysListen && isListening && (
            <span className="absolute inset-0 rounded-full bg-emerald-400 animate-pulse-ring pointer-events-none" />
          )}
          {alwaysListen ? <Mic className="w-7 h-7" /> : <MicOff className="w-7 h-7" />}
          <span className="text-[9px] font-extrabold leading-none mt-0.5">
            {alwaysListen ? (isListening ? 'Hearing' : 'Ready') : 'Muted'}
          </span>
        </button>

        {/* Silly Cat Echo Button */}
        <button
          onClick={handleSillyEcho}
          className={`relative w-14 h-14 mx-auto rounded-full flex flex-col items-center justify-center shadow-lg border-3 border-white transition-transform active:scale-90 ${
            isEchoRecording
              ? 'bg-amber-500 text-white scale-110'
              : 'bg-gradient-to-b from-amber-300 to-orange-400 text-white'
          }`}
          aria-label="Silly Echo"
        >
          {isEchoRecording && (
            <span className="absolute inset-0 rounded-full bg-amber-400 animate-pulse-ring pointer-events-none" />
          )}
          <Repeat className="w-5 h-5" />
          <span className="text-[9px] font-extrabold leading-none mt-0.5">
            {isEchoRecording ? 'Say!' : 'Echo'}
          </span>
        </button>
      </div>
    </>
  );
}

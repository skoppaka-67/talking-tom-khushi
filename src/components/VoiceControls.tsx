import { Mic, MicOff, Repeat } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { sttEngine } from '../voice/sttEngine';
import { echoEngine } from '../voice/echoEngine';
import { localBrain } from '../brain/localBrain';
import { tomSpeak } from '../voice/speakHelper';
import { sfxEngine } from '../voice/sfxEngine';

export function VoiceControls() {
  const isListening = useGameStore((s) => s.isListening);
  const isEchoRecording = useGameStore((s) => s.isEchoRecording);
  const room = useGameStore((s) => s.room);
  const languageMix = useGameStore((s) => s.parentSettings.languageMix);
  const childName = useGameStore((s) => s.parentSettings.childName) || 'Khushi';
  const setListening = useGameStore((s) => s.setListening);
  const setEchoRecording = useGameStore((s) => s.setEchoRecording);
  const setSpeaking = useGameStore((s) => s.setSpeaking);
  const setMouthOpen = useGameStore((s) => s.setMouthOpen);
  const setTomMood = useGameStore((s) => s.setTomMood);
  const addStars = useGameStore((s) => s.addStars);
  const recordWordPracticed = useGameStore((s) => s.recordWordPracticed);

  const handleTalkPress = () => {
    if (isListening) {
      sttEngine.stop();
      setListening(false);
      return;
    }

    sfxEngine.playPop();
    const listenLang = languageMix === 'telugu' ? 'te-IN' : 'en-IN';
    setListening(true);

    const started = sttEngine.start(listenLang, {
      onResult: (transcript) => {
        setListening(false);
        const reply = localBrain.respond(transcript, { room, childName });
        if (reply.wordTag) recordWordPracticed(reply.wordTag);
        if (reply.starReward) addStars(reply.starReward);
        tomSpeak(reply.utterance, {
          mood: reply.mood,
          particles: reply.particles,
        });
      },
      onError: () => {
        setListening(false);
        tomSpeak(
          {
            en: 'I am listening! Tap the microphone and say Hello, Apple, or Dog!',
            teScript: 'నేను వింటున్నాను! హలో లేదా ఆపిల్ అని చెప్పు!',
            teTranslit: 'Nēnu viṇṭunnānu! Hello lēdā Apple ani cheppu!',
          },
          { mood: 'happy' }
        );
      },
      onEnd: () => {
        setListening(false);
      },
    });

    if (!started) {
      setListening(false);
    }
  };

  const handleSillyEcho = () => {
    if (isEchoRecording) {
      echoEngine.stop();
      setEchoRecording(false);
      return;
    }

    sfxEngine.playPop();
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
            en: 'Allow microphone permission so I can repeat your funny voice!',
            teScript: 'మైక్ ఆన్ చెయ్యి, నేను నీలాగే మాట్లాడతాను!',
            teTranslit: 'Mic on cheyyi, nēnu nīlāgē māṭlāḍatānu!',
          },
          { mood: 'happy' }
        );
      },
    });
  };

  return (
    <div className="fixed right-3 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-3">
      {/* Main Conversational Mic Button */}
      <button
        onClick={handleTalkPress}
        className={`relative w-16 h-16 rounded-full flex flex-col items-center justify-center shadow-xl border-4 border-white transition-transform active:scale-90 ${
          isListening
            ? 'bg-rose-500 text-white scale-110'
            : 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white'
        }`}
        aria-label="Talk to Tom"
      >
        {isListening && (
          <span className="absolute inset-0 rounded-full bg-rose-400 animate-pulse-ring pointer-events-none" />
        )}
        {isListening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
        <span className="text-[10px] font-extrabold leading-none mt-0.5">
          {isListening ? 'Listen' : 'Talk'}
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
  );
}

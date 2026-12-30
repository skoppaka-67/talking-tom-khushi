import { useEffect, useState } from 'react';
import { X, Volume2 } from 'lucide-react';
import { generateSoundSafariPuzzle } from '../brain/curriculum';
import type { AnimalItem } from '../brain/bilingualDict';
import { useGameStore } from '../store/useGameStore';
import { tomSpeak } from '../voice/speakHelper';
import { sfxEngine } from '../voice/sfxEngine';

export function SoundSafari() {
  const [round, setRound] = useState(0);
  const [puzzle, setPuzzle] = useState(() => generateSoundSafariPuzzle(0));
  const [solved, setSolved] = useState(false);

  const setActiveGame = useGameStore((s) => s.setActiveGame);
  const addStars = useGameStore((s) => s.addStars);
  const recordGameCompleted = useGameStore((s) => s.recordGameCompleted);
  const recordWordPracticed = useGameStore((s) => s.recordWordPracticed);

  useEffect(() => {
    const next = generateSoundSafariPuzzle(round);
    setPuzzle(next);
    setSolved(false);
    tomSpeak(next.prompt, { mood: 'excited' });
  }, [round]);

  const handleChoice = (animal: AnimalItem) => {
    if (solved) return;
    if (animal.id === puzzle.target.id) {
      setSolved(true);
      sfxEngine.playStarChime();
      addStars(1);
      recordGameCompleted();
      recordWordPracticed(`${animal.en} (${animal.teScript})`);
      tomSpeak(
        {
          en: `Yay! ${animal.en}! ${animal.soundText}`,
          teScript: `భలే! అది ${animal.teScript}!`,
          teTranslit: `Bhalē! Adi ${animal.teTranslit}!`,
        },
        {
          mood: 'proud',
          particles: 'stars',
          onDone: () => {
            setTimeout(() => setRound((r) => r + 1), 950);
          },
        }
      );
    } else {
      sfxEngine.playBoing();
      tomSpeak(
        {
          en: `That is a ${animal.en}! Listen again: ${puzzle.target.soundText}`,
          teScript: `అది ${animal.teScript}! మళ్ళీ విను!`,
          teTranslit: `Adi ${animal.teTranslit}! Maḷḷī vinu!`,
        },
        { mood: 'happy' }
      );
    }
  };

  return (
    <div className="absolute inset-x-3 bottom-24 z-30 mx-auto max-w-md rounded-3xl bg-white/92 p-4 shadow-2xl backdrop-blur-md border-4 border-amber-200">
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => tomSpeak(puzzle.prompt, { mood: 'excited' })}
          className="flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-sm font-bold text-amber-800 active:scale-95"
        >
          <Volume2 className="w-4 h-4" />
          <span>Sound Safari 🦁 (Tap to hear)</span>
        </button>
        <button
          onClick={() => setActiveGame('none')}
          className="rounded-full bg-rose-100 p-2 text-rose-600 active:scale-95"
          aria-label="Close game"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {puzzle.choices.map((animal) => (
          <button
            key={animal.id}
            onClick={() => handleChoice(animal)}
            className={`flex flex-col items-center justify-center rounded-2xl p-3 shadow-md border-2 transition-transform active:scale-95 ${
              solved && animal.id === puzzle.target.id
                ? 'bg-amber-100 border-amber-400 scale-105'
                : 'bg-gradient-to-b from-amber-50 to-white border-amber-200'
            }`}
          >
            <span className="text-5xl">{animal.emoji}</span>
            <span className="mt-1 text-xs font-bold text-slate-600">{animal.en}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

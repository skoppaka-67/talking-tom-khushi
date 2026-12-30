import { useEffect, useState } from 'react';
import { X, Volume2 } from 'lucide-react';
import { generatePatternPuzzle, type PatternPuzzle } from '../brain/curriculum';
import { useGameStore } from '../store/useGameStore';
import { tomSpeak } from '../voice/speakHelper';
import { sfxEngine } from '../voice/sfxEngine';

export function PatternTrain() {
  const [round, setRound] = useState(0);
  const [puzzle, setPuzzle] = useState<PatternPuzzle>(() => generatePatternPuzzle(0));
  const [solved, setSolved] = useState(false);

  const setActiveGame = useGameStore((s) => s.setActiveGame);
  const addStars = useGameStore((s) => s.addStars);
  const recordGameCompleted = useGameStore((s) => s.recordGameCompleted);
  const recordWordPracticed = useGameStore((s) => s.recordWordPracticed);

  useEffect(() => {
    const next = generatePatternPuzzle(round);
    setPuzzle(next);
    setSolved(false);
    tomSpeak(next.prompt, { mood: 'happy' });
  }, [round]);

  const handleChoice = (choice: PatternPuzzle['choices'][number]) => {
    if (solved) return;
    if (choice.label === puzzle.answer.label) {
      setSolved(true);
      sfxEngine.playStarChime();
      addStars(1);
      recordGameCompleted();
      recordWordPracticed(`Pattern: ${choice.label} (${choice.teScript})`);
      tomSpeak(
        {
          en: `Yay! ${choice.label}! You solved the pattern!`,
          teScript: `సూపర్! ${choice.teScript}! భలే కనిపెట్టావు!`,
          teTranslit: `Super! ${choice.teTranslit}! Bhalē kanipeṭṭāvu!`,
        },
        {
          mood: 'proud',
          particles: 'stars',
          onDone: () => {
            setTimeout(() => setRound((r) => r + 1), 900);
          },
        }
      );
    } else {
      sfxEngine.playBoing();
      tomSpeak(
        {
          en: `Ooh, that is ${choice.label}! Let us try again—look closely!`,
          teScript: `అది ${choice.teScript}! మళ్ళీ ఒకసారి చూడు!`,
          teTranslit: `Adi ${choice.teTranslit}! Maḷḷī okasāri chūḍu!`,
        },
        { mood: 'happy' }
      );
    }
  };

  return (
    <div className="absolute inset-x-3 bottom-24 z-30 mx-auto max-w-md rounded-3xl bg-white/92 p-4 shadow-2xl backdrop-blur-md border-4 border-indigo-200">
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => tomSpeak(puzzle.prompt, { mood: 'happy' })}
          className="flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1.5 text-sm font-bold text-indigo-700 active:scale-95"
          aria-label="Repeat question"
        >
          <Volume2 className="w-4 h-4" />
          <span>Pattern Train 🚂</span>
        </button>
        <button
          onClick={() => setActiveGame('none')}
          className="rounded-full bg-rose-100 p-2 text-rose-600 active:scale-95"
          aria-label="Close game"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Train sequence */}
      <div className="flex items-center justify-center gap-2 mb-4 bg-amber-50 rounded-2xl p-3 border-2 border-amber-200">
        {puzzle.sequence.map((item, idx) => (
          <div
            key={idx}
            className="w-14 h-14 rounded-2xl bg-white shadow flex items-center justify-center text-3xl border-2 border-amber-100"
          >
            {item.emoji}
          </div>
        ))}
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl font-extrabold border-2 border-dashed ${
            solved
              ? 'bg-emerald-100 border-emerald-400 scale-110 transition-transform'
              : 'bg-indigo-50 border-indigo-400 text-indigo-500 animate-pulse'
          }`}
        >
          {solved ? puzzle.answer.emoji : '?'}
        </div>
      </div>

      {/* Choices */}
      <div className="grid grid-cols-3 gap-3">
        {puzzle.choices.map((choice) => (
          <button
            key={choice.label}
            onClick={() => handleChoice(choice)}
            className="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-indigo-50 to-white p-3 shadow-md border-2 border-indigo-200 active:scale-95 transition-transform"
          >
            <span className="text-4xl">{choice.emoji}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

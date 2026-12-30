import { useEffect, useState } from 'react';
import { X, Volume2 } from 'lucide-react';
import { generateOddOneOutPuzzle, type OddOneOutPuzzle } from '../brain/curriculum';
import { useGameStore } from '../store/useGameStore';
import { tomSpeak } from '../voice/speakHelper';
import { sfxEngine } from '../voice/sfxEngine';

export function OddOneOut() {
  const [round, setRound] = useState(0);
  const [puzzle, setPuzzle] = useState<OddOneOutPuzzle>(() => generateOddOneOutPuzzle(0));
  const [solved, setSolved] = useState(false);

  const setActiveGame = useGameStore((s) => s.setActiveGame);
  const addStars = useGameStore((s) => s.addStars);
  const recordGameCompleted = useGameStore((s) => s.recordGameCompleted);
  const recordWordPracticed = useGameStore((s) => s.recordWordPracticed);

  useEffect(() => {
    const next = generateOddOneOutPuzzle(round);
    setPuzzle(next);
    setSolved(false);
    tomSpeak(next.prompt, { mood: 'happy' });
  }, [round]);

  const handleTap = (item: OddOneOutPuzzle['items'][number]) => {
    if (solved) return;
    if (item.isOdd) {
      setSolved(true);
      sfxEngine.playStarChime();
      addStars(1);
      recordGameCompleted();
      recordWordPracticed(`Odd One Out: ${puzzle.oddItem.label}`);
      tomSpeak(
        {
          en: `Yes! ${puzzle.oddItem.label} is the different one! Smart thinker!`,
          teScript: `భలే! ${puzzle.oddItem.teScript} వేరుగా ఉంది! నువ్వు చాలా తెలివైనదానివి!`,
          teTranslit: `Bhalē! ${puzzle.oddItem.teTranslit} vērugā undi! Nuvvu chālā telivainadānivi!`,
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
          en: `That is a ${item.label}! Look for the one that is different!`,
          teScript: `అది కాదు! వేరుగా ఉన్నదానిని చూడు!`,
          teTranslit: `Adi kādu! Vērugā unnadānini chūḍu!`,
        },
        { mood: 'happy' }
      );
    }
  };

  return (
    <div className="absolute inset-x-3 bottom-24 z-30 mx-auto max-w-md rounded-3xl bg-white/92 p-4 shadow-2xl backdrop-blur-md border-4 border-emerald-200">
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => tomSpeak(puzzle.prompt, { mood: 'happy' })}
          className="flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1.5 text-sm font-bold text-emerald-700 active:scale-95"
        >
          <Volume2 className="w-4 h-4" />
          <span>Odd One Out 🔍</span>
        </button>
        <button
          onClick={() => setActiveGame('none')}
          className="rounded-full bg-rose-100 p-2 text-rose-600 active:scale-95"
          aria-label="Close game"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {puzzle.items.map((item) => (
          <button
            key={item.id}
            onClick={() => handleTap(item)}
            className={`flex flex-col items-center justify-center rounded-2xl p-4 shadow-md border-2 transition-transform active:scale-95 ${
              solved && item.isOdd
                ? 'bg-emerald-100 border-emerald-400 scale-105'
                : 'bg-gradient-to-b from-emerald-50 to-white border-emerald-200'
            }`}
          >
            <span className="text-5xl">{item.emoji}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

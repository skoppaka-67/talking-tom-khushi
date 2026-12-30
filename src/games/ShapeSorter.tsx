import { useEffect, useState } from 'react';
import { X, Volume2 } from 'lucide-react';
import { generateShapePuzzle, type ShapePuzzle } from '../brain/curriculum';
import { useGameStore } from '../store/useGameStore';
import { tomSpeak } from '../voice/speakHelper';
import { sfxEngine } from '../voice/sfxEngine';

export function ShapeSorter() {
  const [round, setRound] = useState(0);
  const [puzzle, setPuzzle] = useState<ShapePuzzle>(() => generateShapePuzzle(0));
  const [solved, setSolved] = useState(false);

  const setActiveGame = useGameStore((s) => s.setActiveGame);
  const addStars = useGameStore((s) => s.addStars);
  const recordGameCompleted = useGameStore((s) => s.recordGameCompleted);
  const recordWordPracticed = useGameStore((s) => s.recordWordPracticed);

  useEffect(() => {
    const next = generateShapePuzzle(round);
    setPuzzle(next);
    setSolved(false);
    tomSpeak(next.prompt, { mood: 'happy' });
  }, [round]);

  const handleChoice = (choiceId: string) => {
    if (solved) return;
    if (choiceId === puzzle.target.id) {
      setSolved(true);
      sfxEngine.playStarChime();
      addStars(1);
      recordGameCompleted();
      recordWordPracticed(`${puzzle.target.en} (${puzzle.target.teScript})`);
      tomSpeak(
        {
          en: `Woohoo! You found ${puzzle.target.en}!`,
          teScript: `భలే! ${puzzle.target.teScript} కనిపెట్టావు!`,
          teTranslit: `Bhalē! ${puzzle.target.teTranslit} kanipeṭṭāvu!`,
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
          en: `Good try! Let us look for ${puzzle.target.en}!`,
          teScript: `మళ్ళీ చూడు! ${puzzle.target.teScript} ఎక్కడ ఉంది?`,
          teTranslit: `Maḷḷī chūḍu! ${puzzle.target.teTranslit} ekkaḍa undi?`,
        },
        { mood: 'happy' }
      );
    }
  };

  return (
    <div className="absolute inset-x-3 bottom-24 z-30 mx-auto max-w-md rounded-3xl bg-white/92 p-4 shadow-2xl backdrop-blur-md border-4 border-sky-200">
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => tomSpeak(puzzle.prompt, { mood: 'happy' })}
          className="flex items-center gap-2 rounded-full bg-sky-100 px-3 py-1.5 text-sm font-bold text-sky-800 active:scale-95"
        >
          <Volume2 className="w-4 h-4" />
          <span>Shapes & Sizes ⭐</span>
        </button>
        <button
          onClick={() => setActiveGame('none')}
          className="rounded-full bg-rose-100 p-2 text-rose-600 active:scale-95"
          aria-label="Close game"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className={`grid gap-3 ${puzzle.choices.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {puzzle.choices.map((c) => (
          <button
            key={c.id}
            onClick={() => handleChoice(c.id)}
            className={`flex flex-col items-center justify-center rounded-2xl min-h-[104px] p-3 shadow-md border-2 transition-transform active:scale-95 ${
              solved && c.id === puzzle.target.id
                ? 'bg-sky-100 border-sky-400 scale-105'
                : 'bg-gradient-to-b from-sky-50 to-white border-sky-200'
            }`}
          >
            <span style={{ transform: `scale(${c.scale})` }} className="text-4xl inline-block">
              {c.emoji}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

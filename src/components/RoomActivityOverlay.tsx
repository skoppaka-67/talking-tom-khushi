import { useEffect, useRef, useState } from 'react';
import { BATH_BUBBLES, FOODS, NUMBERS_1_TO_5, type FoodItem } from '../brain/bilingualDict';
import { generateKitchenChallenge, getKitchenChallengePrompt } from '../brain/curriculum';
import { useGameStore, type BathroomStep, type MiniGameId } from '../store/useGameStore';
import { tomSpeak } from '../voice/speakHelper';
import { sfxEngine } from '../voice/sfxEngine';

const MINI_GAMES: { id: MiniGameId; emoji: string; label: string; bg: string }[] = [
  { id: 'pattern', emoji: '🚂', label: 'Patterns', bg: 'from-indigo-400 to-indigo-500' },
  { id: 'oddOneOut', emoji: '🔍', label: 'Logic', bg: 'from-emerald-400 to-teal-500' },
  { id: 'soundSafari', emoji: '🦁', label: 'Sounds', bg: 'from-amber-400 to-orange-500' },
  { id: 'shapeSorter', emoji: '⭐', label: 'Shapes', bg: 'from-sky-400 to-blue-500' },
];

const BATH_STEPS: { id: BathroomStep; emoji: string; label: string; next: BathroomStep }[] = [
  { id: 'potty', emoji: '🚽', label: '1. Potty', next: 'soap' },
  { id: 'soap', emoji: '🧼', label: '2. Soap', next: 'water' },
  { id: 'water', emoji: '🚿', label: '3. Water', next: 'towel' },
  { id: 'towel', emoji: '🧻', label: '4. Towel', next: 'done' },
];

export function RoomActivityOverlay() {
  const room = useGameStore((s) => s.room);
  const activeGame = useGameStore((s) => s.activeGame);
  const setActiveGame = useGameStore((s) => s.setActiveGame);
  const kitchenChallenge = useGameStore((s) => s.kitchenChallenge);
  const setKitchenChallenge = useGameStore((s) => s.setKitchenChallenge);
  const incrementKitchenFed = useGameStore((s) => s.incrementKitchenFed);
  const bathroomStep = useGameStore((s) => s.bathroomStep);
  const setBathroomStep = useGameStore((s) => s.setBathroomStep);
  const bedroomLightsOff = useGameStore((s) => s.bedroomLightsOff);
  const toggleBedroomLights = useGameStore((s) => s.toggleBedroomLights);
  const countedStars = useGameStore((s) => s.countedStars);
  const incrementCountedStars = useGameStore((s) => s.incrementCountedStars);
  const resetCountedStars = useGameStore((s) => s.resetCountedStars);
  const updateNeeds = useGameStore((s) => s.updateNeeds);
  const addStars = useGameStore((s) => s.addStars);
  const recordWordPracticed = useGameStore((s) => s.recordWordPracticed);
  const childName = useGameStore((s) => s.parentSettings.childName) || 'Khushi';
  const childNameTe = childName.toLowerCase() === 'khushi' ? 'ఖుషి' : childName;

  const [challengeIdx, setChallengeIdx] = useState(1);
  const [poppedBubbles, setPoppedBubbles] = useState<string[]>([]);
  const nextChallengeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (nextChallengeTimerRef.current !== null) {
        clearTimeout(nextChallengeTimerRef.current);
      }
    };
  }, []);

  if (activeGame !== 'none') return null;

  // --- LIVING ROOM: Mini-Game Toybox ---
  if (room === 'living') {
    return (
      <div className="fixed left-3 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2.5">
        {MINI_GAMES.map((g) => (
          <button
            key={g.id}
            onClick={() => {
              sfxEngine.playPop();
              setActiveGame(g.id);
            }}
            className={`w-16 h-16 rounded-2xl bg-gradient-to-b ${g.bg} text-white shadow-lg border-3 border-white flex flex-col items-center justify-center active:scale-90 transition-transform`}
            aria-label={g.label}
          >
            <span className="text-2xl leading-none">{g.emoji}</span>
            <span className="text-[10px] font-extrabold mt-1">{g.label}</span>
          </button>
        ))}
      </div>
    );
  }

  // --- KITCHEN: Counting, Colors & Cause-and-Effect Feeding ---
  if (room === 'kitchen') {
    const targetFood = FOODS.find((f) => f.id === kitchenChallenge.targetFoodId) ?? FOODS[0];

    const handleFeed = (food: FoodItem) => {
      if (food.taste === 'spicy') {
        sfxEngine.playSpicy();
        tomSpeak(
          {
            en: 'Whoa! Spicy chili! Hot hot hot! Give me cold milk please!',
            teScript: 'అమ్మో! మిరపకాయ చాలా కారం! నాకు చల్లని పాలు ఇవ్వు!',
            teTranslit: 'Ammō! Mirapakāya chālā kāram! Nāku challani pālu ivvu!',
          },
          { mood: 'spicy', particles: 'fire' }
        );
        recordWordPracticed('Spicy (కారం)');
        return;
      }

      sfxEngine.playChomp();
      updateNeeds({ hunger: 18 });
      recordWordPracticed(`${food.en} (${food.teScript})`);

      if (food.id === kitchenChallenge.targetFoodId) {
        // Already reached the target count — teach stopping at the right number!
        if (kitchenChallenge.fedCount >= kitchenChallenge.targetCount) {
          sfxEngine.playGiggle();
          tomSpeak(
            {
              en: `Haha, too many! My tummy is full—we already counted ${kitchenChallenge.targetCount}!`,
              teScript: `హహహా, నా పొట్ట నిండిపోయింది! మనం సరిగ్గా ${NUMBERS_1_TO_5[Math.min(4, kitchenChallenge.targetCount - 1)].teScript} లెక్కపెట్టాము!`,
              teTranslit: `Hahaha, nā poṭṭa niṇḍipōyindi! Manam sariggā ${NUMBERS_1_TO_5[Math.min(4, kitchenChallenge.targetCount - 1)].teTranslit} lekkapeṭṭāmu!`,
            },
            { mood: 'giggle' }
          );
          return;
        }

        const nextCount = kitchenChallenge.fedCount + 1;
        incrementKitchenFed();
        const numWord = NUMBERS_1_TO_5[Math.min(4, nextCount - 1)];

        if (nextCount === kitchenChallenge.targetCount) {
          sfxEngine.playStarChime();
          addStars(1);
          const nextIdx = challengeIdx;
          setChallengeIdx((i) => i + 1);

          if (nextChallengeTimerRef.current !== null) {
            clearTimeout(nextChallengeTimerRef.current);
          }
          nextChallengeTimerRef.current = window.setTimeout(() => {
            const nextChallenge = generateKitchenChallenge(nextIdx);
            setKitchenChallenge(nextChallenge);
            if (useGameStore.getState().room === 'kitchen') {
              tomSpeak(getKitchenChallengePrompt(nextChallenge), { mood: 'happy' });
            }
          }, 3200);

          tomSpeak(
            {
              en: `${numWord.en}! Yum yum! You counted ${kitchenChallenge.targetCount} ${food.en}! Super job, ${childName}!`,
              teScript: `${numWord.teScript}! భలే లెక్కపెట్టావు ${childNameTe}! చాలా రుచిగా ఉంది!`,
              teTranslit: `${numWord.teTranslit}! Bhalē lekkapeṭṭāvu ${childName}! Chālā ruchigā undi!`,
            },
            {
              mood: 'proud',
              particles: 'stars',
            }
          );
        } else {
          tomSpeak(
            {
              en: `${numWord.en}! Yummy ${food.colorEn} ${food.en}! Let us give one more!`,
              teScript: `${numWord.teScript}! ఇంకొక ${food.teScript} ఇవ్వు!`,
              teTranslit: `${numWord.teTranslit}! Inkoka ${food.teTranslit} ivvu!`,
            },
            { mood: 'eating', particles: 'sparkles' }
          );
        }
      } else if (food.id === 'milk' && useGameStore.getState().tomMood === 'spicy') {
        sfxEngine.playStarChime();
        addStars(1);
        tomSpeak(
          {
            en: 'Aah! Cold milk feels so much better! Thank you!',
            teScript: 'ఆహా! చల్లని పాలు చాలా బాగున్నాయి! థాంక్స్!',
            teTranslit: 'Āhā! Challani pālu chālā bāgunnāyi! Thanks!',
          },
          { mood: 'happy', particles: 'hearts' }
        );
      } else {
        tomSpeak(
          {
            en: `Yummy ${food.en}! It is ${food.colorEn}! Can you also find the ${targetFood.colorEn} ${targetFood.en}?`,
            teScript: `వావ్, ${food.teScript}! మరి ${targetFood.colorTeScript} ${targetFood.teScript} ఎక్కడ ఉంది?`,
            teTranslit: `Wow, ${food.teTranslit}! Mari ${targetFood.colorTeTranslit} ${targetFood.teTranslit} ekkaḍa undi?`,
          },
          { mood: 'eating', particles: 'sparkles' }
        );
      }
    };

    return (
      <div className="fixed bottom-24 inset-x-3 z-20 mx-auto max-w-md">
        <div className="mb-2 flex items-center justify-center">
          <button
            onClick={() => tomSpeak(getKitchenChallengePrompt(kitchenChallenge), { mood: 'happy' })}
            className="rounded-full bg-white/90 px-4 py-1.5 text-sm font-extrabold text-amber-800 shadow-md border-2 border-amber-200 flex items-center gap-2"
          >
            <span>Goal:</span>
            <span className="text-lg">{targetFood.emoji}</span>
            <span>
              {kitchenChallenge.fedCount} / {kitchenChallenge.targetCount}
            </span>
          </button>
        </div>
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-1 px-1">
          {FOODS.map((food) => (
            <button
              key={food.id}
              onClick={() => handleFeed(food)}
              className={`shrink-0 w-15 h-16 rounded-2xl bg-white/95 shadow-md border-2 flex flex-col items-center justify-center active:scale-90 transition-transform ${
                food.id === kitchenChallenge.targetFoodId
                  ? 'border-amber-400 ring-2 ring-amber-300'
                  : 'border-white'
              }`}
            >
              <span className="text-3xl leading-none">{food.emoji}</span>
              <span className="text-[10px] font-bold text-slate-600 mt-1">{food.en}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // --- BATHROOM: Hygiene Sequencing + Telugu/English Bubble Pop ---
  if (room === 'bathroom') {
    const visibleBubbles = BATH_BUBBLES.filter((b) => !poppedBubbles.includes(b.id)).slice(0, 4);

    const handleStep = (step: (typeof BATH_STEPS)[number]) => {
      const current = bathroomStep === 'done' ? 'potty' : bathroomStep;
      if (step.id === current) {
        sfxEngine.playStarChime();
        setBathroomStep(step.next);
        updateNeeds({ cleanliness: 25 });

        if (step.id === 'potty') {
          tomSpeak(
            {
              en: 'Good job using the potty! Next, let us wash hands with soap!',
              teScript: 'సూపర్! ఇప్పుడు సబ్బుతో చేతులు కడుక్కుందాం!',
              teTranslit: 'Super! Ippuḍu sabbutō chētulu kaḍukkundām!',
            },
            { mood: 'happy', particles: 'sparkles' }
          );
        } else if (step.id === 'soap') {
          tomSpeak(
            {
              en: 'Scrub scrub with soap! Now let us rinse with water!',
              teScript: 'సబ్బుతో బాగా రుద్దాము! ఇప్పుడు నీళ్ళతో కడుగుదాం!',
              teTranslit: 'Sabbutō bāgā ruddāmu! Ippuḍu nīḷḷatō kaḍugudām!',
            },
            { mood: 'giggle', particles: 'bubbles' }
          );
        } else if (step.id === 'water') {
          tomSpeak(
            {
              en: 'Splash splash! Clean water! Last step—dry with the towel!',
              teScript: 'చల్లని నీళ్ళు! చివరగా టవల్ తో తుడుచుకుందాం!',
              teTranslit: 'Challani nīḷḷu! Chivaragā towel tō tuḍuchukundām!',
            },
            { mood: 'excited', particles: 'bubbles' }
          );
        } else {
          addStars(1);
          tomSpeak(
            {
              en: `Sparkling clean! You did all the steps in order, ${childName}!`,
              teScript: `భలే శుభ్రంగా అయ్యాను ${childNameTe}! నువ్వు సూపర్!`,
              teTranslit: `Bhalē śubhrangā ayyānu ${childName}! Nuvvu super!`,
            },
            { mood: 'proud', particles: 'stars' }
          );
          setTimeout(() => setBathroomStep('potty'), 2500);
        }
      } else {
        sfxEngine.playBoing();
        const needed = BATH_STEPS.find((s) => s.id === current) ?? BATH_STEPS[0];
        tomSpeak(
          {
            en: `First let us do ${needed.label.slice(3)}!`,
            teScript: `ముందు ${needed.id === 'soap' ? 'సబ్బు' : needed.id === 'water' ? 'నీళ్ళు' : needed.id === 'towel' ? 'టవల్' : 'పాటీ'} చేద్దాం!`,
            teTranslit: `Mundu ${needed.label.slice(3)} chēddām!`,
          },
          { mood: 'happy' }
        );
      }
    };

    const handlePopBubble = (b: (typeof BATH_BUBBLES)[number]) => {
      sfxEngine.playPop();
      recordWordPracticed(`${b.display} — ${b.en}`);
      setPoppedBubbles((prev) => {
        const next = [...prev, b.id];
        return next.length >= BATH_BUBBLES.length ? [] : next;
      });
      tomSpeak(
        {
          en: `Pop! ${b.en}`,
          teScript: `పాప్! ${b.teScript}`,
          teTranslit: `Pop! ${b.teTranslit}`,
        },
        { mood: 'giggle', particles: 'bubbles' }
      );
    };

    return (
      <>
        {/* Floating Learning Bubbles */}
        <div className="fixed left-3 top-28 z-20 flex flex-col gap-3">
          {visibleBubbles.map((b) => (
            <button
              key={b.id}
              onClick={() => handlePopBubble(b)}
              style={{ borderColor: b.color }}
              className="w-15 h-15 rounded-full bg-white/75 backdrop-blur-sm border-4 shadow-lg flex items-center justify-center text-2xl font-black text-slate-800 animate-float-slow active:scale-125 transition-transform"
              aria-label={`Pop bubble ${b.display}`}
            >
              {b.display}
            </button>
          ))}
        </div>

        {/* Hygiene Sequence Bar */}
        <div className="fixed bottom-24 inset-x-3 z-20 mx-auto max-w-md flex items-center justify-center gap-2">
          {BATH_STEPS.map((s) => {
            const isCurrent = bathroomStep === s.id || (bathroomStep === 'done' && s.id === 'potty');
            return (
              <button
                key={s.id}
                onClick={() => handleStep(s)}
                className={`flex-1 py-2.5 px-2 rounded-2xl bg-white/95 shadow-md border-2 flex flex-col items-center active:scale-95 transition-transform ${
                  isCurrent ? 'border-sky-400 ring-2 ring-sky-300 scale-105' : 'border-white opacity-80'
                }`}
              >
                <span className="text-2xl">{s.emoji}</span>
                <span className="text-[10px] font-extrabold text-slate-700 mt-0.5">{s.label}</span>
              </button>
            );
          })}
        </div>
      </>
    );
  }

  // --- BEDROOM: Light Switch, Bilingual Star Counting & Mini-Story ---
  const handleTapStar = () => {
    if (countedStars >= 5) {
      resetCountedStars();
      return;
    }
    const next = countedStars + 1;
    incrementCountedStars();
    updateNeeds({ energy: 20 });
    const numWord = NUMBERS_1_TO_5[next - 1];
    sfxEngine.playStarChime();
    recordWordPracticed(`Star ${numWord.value} (${numWord.teScript})`);

    if (next === 5) {
      addStars(1);
      tomSpeak(
        {
          en: 'Five shiny stars! Goodnight, sweet dreams!',
          teScript: 'ఐదు నక్షత్రాలు! శుభరాత్రి, హాయిగా నిద్రపో!',
          teTranslit: 'Aidu nakṣatrālu! Śubharātri, hāyigā nidrapō!',
        },
        { mood: 'sleepy', particles: 'stars' }
      );
    } else {
      tomSpeak(
        {
          en: `${numWord.en} star!`,
          teScript: `${numWord.teScript} నక్షత్రం!`,
          teTranslit: `${numWord.teTranslit} nakṣatram!`,
        },
        { mood: 'sleepy', particles: 'stars' }
      );
    }
  };

  const handleStory = () => {
    sfxEngine.playPop();
    tomSpeak(
      {
        en: `Once upon a time, a little kitty and ${childName} looked at the bright moon, counted one, two, three stars, and went happily to sleep!`,
        teScript: `అనగనగా ఒక చిట్టి పిల్లి, ${childNameTe} కలిసి చందమామను చూసి, ఒకటి రెండు మూడు నక్షత్రాలు లెక్కపెట్టి, హాయిగా నిద్రపోయారు!`,
        teTranslit: `Anaganagā oka chiṭṭi pilli, ${childName} kalisi chandamāmanu chūsi, hāyigā nidrapōyāru!`,
      },
      { mood: 'sleepy', particles: 'stars' }
    );
  };

  return (
    <div className="fixed bottom-24 inset-x-3 z-20 mx-auto max-w-md flex items-center justify-center gap-3">
      <button
        onClick={() => {
          sfxEngine.playPop();
          toggleBedroomLights();
          resetCountedStars();
        }}
        className="flex-1 py-3 px-4 rounded-2xl bg-white/90 shadow-lg border-2 border-violet-200 flex items-center justify-center gap-2 font-extrabold text-violet-800 active:scale-95"
      >
        <span className="text-2xl">{bedroomLightsOff ? '💡' : '🌙'}</span>
        <span>{bedroomLightsOff ? 'Lights On' : 'Lights Off'}</span>
      </button>

      {bedroomLightsOff && (
        <button
          onClick={handleTapStar}
          className="flex-1 py-3 px-4 rounded-2xl bg-amber-300 shadow-lg border-2 border-amber-100 flex items-center justify-center gap-2 font-extrabold text-amber-950 active:scale-95"
        >
          <span className="text-2xl">⭐</span>
          <span>Count ({countedStars}/5)</span>
        </button>
      )}

      <button
        onClick={handleStory}
        className="py-3 px-4 rounded-2xl bg-indigo-500 text-white shadow-lg border-2 border-indigo-300 flex items-center justify-center gap-1 font-extrabold active:scale-95"
      >
        <span className="text-xl">📖</span>
        <span className="text-xs">Story</span>
      </button>
    </div>
  );
}

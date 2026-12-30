import { ANIMALS, FOODS, NUMBERS_1_TO_5, type AnimalItem, type FoodItem } from './bilingualDict';
import type { KitchenChallenge } from '../store/useGameStore';
import type { BilingualUtterance } from '../voice/ttsEngine';

export interface PatternPuzzle {
  sequence: { emoji: string; label: string }[];
  answer: { emoji: string; label: string; teScript: string; teTranslit: string };
  choices: { emoji: string; label: string; teScript: string; teTranslit: string }[];
  prompt: BilingualUtterance;
}

export interface OddOneOutPuzzle {
  items: { id: string; emoji: string; label: string; isOdd: boolean }[];
  oddItem: { id: string; emoji: string; label: string; teScript: string; teTranslit: string };
  prompt: BilingualUtterance;
}

export interface ShapePuzzle {
  target: { id: string; en: string; teScript: string; teTranslit: string; emoji: string; size?: 'big' | 'small' };
  choices: { id: string; en: string; emoji: string; scale: number }[];
  prompt: BilingualUtterance;
}

export function generateKitchenChallenge(seedIndex?: number): KitchenChallenge {
  const healthyFoods = FOODS.filter((f) => f.healthy);
  const idx = seedIndex !== undefined ? seedIndex % healthyFoods.length : Math.floor(Math.random() * healthyFoods.length);
  const food = healthyFoods[idx];
  const targetCount = (seedIndex !== undefined ? (seedIndex % 3) + 1 : Math.floor(Math.random() * 3) + 1); // 1 to 3 for age 3!
  return {
    targetFoodId: food.id,
    targetCount,
    fedCount: 0,
  };
}

export function getKitchenChallengePrompt(challenge: KitchenChallenge): BilingualUtterance {
  const food: FoodItem = FOODS.find((f) => f.id === challenge.targetFoodId) ?? FOODS[0];
  const numWord = NUMBERS_1_TO_5[Math.max(0, Math.min(4, challenge.targetCount - 1))];
  const plural = challenge.targetCount > 1 ? `${food.en}s` : food.en;
  return {
    en: `Can you give me ${numWord.en.toLowerCase()} ${food.colorEn} ${plural}?`,
    teScript: `నాకు ${numWord.teScript} ${food.colorTeScript} ${food.teScript} కావాలి!`,
    teTranslit: `Nāku ${numWord.teTranslit} ${food.colorTeTranslit} ${food.teTranslit} kāvāli!`,
  };
}

const PATTERN_ITEMS = [
  { emoji: '🍎', label: 'Apple', teScript: 'ఆపిల్', teTranslit: 'Apple' },
  { emoji: '🍌', label: 'Banana', teScript: 'అరటిపండు', teTranslit: 'Araṭipaṇḍu' },
  { emoji: '⭐', label: 'Star', teScript: 'నక్షత్రం', teTranslit: 'Nakṣatram' },
  { emoji: '🐶', label: 'Dog', teScript: 'కుక్క', teTranslit: 'Kukka' },
  { emoji: '🚗', label: 'Car', teScript: 'కారు', teTranslit: 'Kāru' },
  { emoji: '🌸', label: 'Flower', teScript: 'పువ్వు', teTranslit: 'Puvvu' },
];

export function generatePatternPuzzle(seedIndex?: number): PatternPuzzle {
  const i = seedIndex !== undefined ? seedIndex % PATTERN_ITEMS.length : Math.floor(Math.random() * PATTERN_ITEMS.length);
  const a = PATTERN_ITEMS[i];
  const b = PATTERN_ITEMS[(i + 1) % PATTERN_ITEMS.length];
  const c = PATTERN_ITEMS[(i + 2) % PATTERN_ITEMS.length];

  // ABAB pattern: [A, B, A, ?] -> answer is B
  const choices = [a, b, c].sort((x, y) => x.label.localeCompare(y.label));
  return {
    sequence: [
      { emoji: a.emoji, label: a.label },
      { emoji: b.emoji, label: b.label },
      { emoji: a.emoji, label: a.label },
    ],
    answer: b,
    choices,
    prompt: {
      en: `${a.label}, ${b.label}, ${a.label}... What comes next?`,
      teScript: `తర్వాత ఏమి వస్తుంది?`,
      teTranslit: `Tarvāta ēmi vastundi?`,
    },
  };
}

const ODD_ONE_OUT_SETS: OddOneOutPuzzle[] = [
  {
    items: [
      { id: 'dog', emoji: '🐶', label: 'Dog', isOdd: false },
      { id: 'cat', emoji: '🐱', label: 'Cat', isOdd: false },
      { id: 'cow', emoji: '🐮', label: 'Cow', isOdd: false },
      { id: 'shoe', emoji: '👟', label: 'Shoe', isOdd: true },
    ],
    oddItem: { id: 'shoe', emoji: '👟', label: 'Shoe', teScript: 'బూటు', teTranslit: 'Būṭu' },
    prompt: {
      en: 'Three are animals! Which one does NOT belong?',
      teScript: 'వీటిలో ఏది వేరుగా ఉంది?',
      teTranslit: 'Vīṭilō ēdi vērugā undi?',
    },
  },
  {
    items: [
      { id: 'apple', emoji: '🍎', label: 'Apple', isOdd: false },
      { id: 'banana', emoji: '🍌', label: 'Banana', isOdd: false },
      { id: 'mango', emoji: '🥭', label: 'Mango', isOdd: false },
      { id: 'car', emoji: '🚗', label: 'Car', isOdd: true },
    ],
    oddItem: { id: 'car', emoji: '🚗', label: 'Car', teScript: 'కారు', teTranslit: 'Kāru' },
    prompt: {
      en: 'Three are yummy fruits! Which one is different?',
      teScript: 'మూడు పండ్లు! ఏది వేరుగా ఉంది?',
      teTranslit: 'Mūḍu paṇḍlu! Ēdi vērugā undi?',
    },
  },
  {
    items: [
      { id: 'car', emoji: '🚗', label: 'Car', isOdd: false },
      { id: 'bus', emoji: '🚌', label: 'Bus', isOdd: false },
      { id: 'train', emoji: '🚂', label: 'Train', isOdd: false },
      { id: 'duck', emoji: '🦆', label: 'Duck', isOdd: true },
    ],
    oddItem: { id: 'duck', emoji: '🦆', label: 'Duck', teScript: 'బాతు', teTranslit: 'Bātu' },
    prompt: {
      en: 'Three go vroom vroom! Which one does NOT belong?',
      teScript: 'వీటిలో ఏది వేరుగా ఉంది?',
      teTranslit: 'Vīṭilō ēdi vērugā undi?',
    },
  },
];

export function generateOddOneOutPuzzle(seedIndex?: number): OddOneOutPuzzle {
  const idx =
    seedIndex !== undefined
      ? seedIndex % ODD_ONE_OUT_SETS.length
      : Math.floor(Math.random() * ODD_ONE_OUT_SETS.length);
  return ODD_ONE_OUT_SETS[idx];
}

export function generateSoundSafariPuzzle(seedIndex?: number): {
  target: AnimalItem;
  choices: AnimalItem[];
  prompt: BilingualUtterance;
} {
  const idx = seedIndex !== undefined ? seedIndex % ANIMALS.length : Math.floor(Math.random() * ANIMALS.length);
  const target = ANIMALS[idx];
  const others = ANIMALS.filter((a) => a.id !== target.id).slice(0, 2);
  const choices = [target, ...others].sort((a, b) => a.en.localeCompare(b.en));
  return {
    target,
    choices,
    prompt: {
      en: `Listen! ${target.soundText} Who made that sound?`,
      teScript: `విను! ఈ శబ్దం ఎవరు చేశారు?`,
      teTranslit: `Vinu! Ī śabdam evaru chēsāru?`,
    },
  };
}

const SHAPE_PUZZLES: ShapePuzzle[] = [
  {
    target: { id: 'circle', en: 'Circle', teScript: 'వృత్తం', teTranslit: 'Vṛttam (Round)', emoji: '🔴' },
    choices: [
      { id: 'circle', en: 'Circle', emoji: '🔴', scale: 1 },
      { id: 'square', en: 'Square', emoji: '🟦', scale: 1 },
      { id: 'star', en: 'Star', emoji: '⭐', scale: 1 },
    ],
    prompt: {
      en: 'Can you find the round Circle?',
      teScript: 'గుండ్రంగా ఉండే వృత్తం ఎక్కడ ఉంది?',
      teTranslit: 'Guṇḍrangā uṇḍē circle ekkaḍa undi?',
    },
  },
  {
    target: { id: 'star', en: 'Star', teScript: 'నక్షత్రం', teTranslit: 'Nakṣatram', emoji: '⭐' },
    choices: [
      { id: 'triangle', en: 'Triangle', emoji: '🔺', scale: 1 },
      { id: 'star', en: 'Star', emoji: '⭐', scale: 1 },
      { id: 'square', en: 'Square', emoji: '🟦', scale: 1 },
    ],
    prompt: {
      en: 'Can you tap the shiny Star?',
      teScript: 'మెరిసే నక్షత్రం ఎక్కడ ఉంది?',
      teTranslit: 'Merisē nakṣatram ekkaḍa undi?',
    },
  },
  {
    target: { id: 'big-bear', en: 'Big Bear', teScript: 'పెద్ద ఎలుగుబంటి', teTranslit: 'Pedda Bear', emoji: '🧸', size: 'big' },
    choices: [
      { id: 'big-bear', en: 'Big', emoji: '🧸', scale: 1.45 },
      { id: 'small-bear', en: 'Small', emoji: '🧸', scale: 0.72 },
    ],
    prompt: {
      en: 'Which teddy bear is BIG?',
      teScript: 'వీటిలో పెద్ద టెడ్డీ బేర్ ఏది?',
      teTranslit: 'Vīṭilō pedda teddy bear ēdi?',
    },
  },
  {
    target: { id: 'small-ball', en: 'Small Ball', teScript: 'చిన్న బంతి', teTranslit: 'Chinna Banti', emoji: '⚽', size: 'small' },
    choices: [
      { id: 'big-ball', en: 'Big', emoji: '⚽', scale: 1.45 },
      { id: 'small-ball', en: 'Small', emoji: '⚽', scale: 0.72 },
    ],
    prompt: {
      en: 'Which ball is SMALL?',
      teScript: 'వీటిలో చిన్న బంతి ఏది?',
      teTranslit: 'Vīṭilō chinna banti ēdi?',
    },
  },
];

export function generateShapePuzzle(seedIndex?: number): ShapePuzzle {
  const idx = seedIndex !== undefined ? seedIndex % SHAPE_PUZZLES.length : Math.floor(Math.random() * SHAPE_PUZZLES.length);
  return SHAPE_PUZZLES[idx];
}

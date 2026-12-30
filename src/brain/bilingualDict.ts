export interface FoodItem {
  id: string;
  en: string;
  teScript: string;
  teTranslit: string;
  colorEn: string;
  colorTeScript: string;
  colorTeTranslit: string;
  colorHex: string;
  emoji: string;
  taste: 'sweet' | 'savory' | 'spicy' | 'cold' | 'crunchy';
  healthy: boolean;
}

export interface AnimalItem {
  id: string;
  en: string;
  teScript: string;
  teTranslit: string;
  soundText: string;
  emoji: string;
  aliases: string[];
}

export interface NumberWord {
  value: number;
  en: string;
  teScript: string;
  teTranslit: string;
}

export interface BubbleToken {
  id: string;
  display: string;
  en: string;
  teScript: string;
  teTranslit: string;
  color: string;
}

export const NUMBERS_1_TO_5: NumberWord[] = [
  { value: 1, en: 'One', teScript: 'ఒకటి', teTranslit: 'Okaṭi' },
  { value: 2, en: 'Two', teScript: 'రెండు', teTranslit: 'Reṇḍu' },
  { value: 3, en: 'Three', teScript: 'మూడు', teTranslit: 'Mūḍu' },
  { value: 4, en: 'Four', teScript: 'నాలుగు', teTranslit: 'Nālugu' },
  { value: 5, en: 'Five', teScript: 'ఐదు', teTranslit: 'Aidu' },
];

export const FOODS: FoodItem[] = [
  {
    id: 'apple',
    en: 'Apple',
    teScript: 'ఆపిల్',
    teTranslit: 'Apple',
    colorEn: 'red',
    colorTeScript: 'ఎరుపు',
    colorTeTranslit: 'erupu',
    colorHex: '#ef4444',
    emoji: '🍎',
    taste: 'crunchy',
    healthy: true,
  },
  {
    id: 'banana',
    en: 'Banana',
    teScript: 'అరటిపండు',
    teTranslit: 'Araṭipaṇḍu',
    colorEn: 'yellow',
    colorTeScript: 'పసుపు',
    colorTeTranslit: 'pasupu',
    colorHex: '#facc15',
    emoji: '🍌',
    taste: 'sweet',
    healthy: true,
  },
  {
    id: 'mango',
    en: 'Mango',
    teScript: 'మామిడిపండు',
    teTranslit: 'Māmiḍipaṇḍu',
    colorEn: 'orange',
    colorTeScript: 'నారింజ',
    colorTeTranslit: 'nārinja',
    colorHex: '#fb923c',
    emoji: '🥭',
    taste: 'sweet',
    healthy: true,
  },
  {
    id: 'milk',
    en: 'Milk',
    teScript: 'పాలు',
    teTranslit: 'Pālu',
    colorEn: 'white',
    colorTeScript: 'తెలుపు',
    colorTeTranslit: 'telupu',
    colorHex: '#f8fafc',
    emoji: '🥛',
    taste: 'cold',
    healthy: true,
  },
  {
    id: 'carrot',
    en: 'Carrot',
    teScript: 'క్యారెట్',
    teTranslit: 'Carrot',
    colorEn: 'orange',
    colorTeScript: 'నారింజ',
    colorTeTranslit: 'nārinja',
    colorHex: '#f97316',
    emoji: '🥕',
    taste: 'crunchy',
    healthy: true,
  },
  {
    id: 'idli',
    en: 'Idli',
    teScript: 'ఇడ్లీ',
    teTranslit: 'Idli',
    colorEn: 'white',
    colorTeScript: 'తెలుపు',
    colorTeTranslit: 'telupu',
    colorHex: '#fefce8',
    emoji: '⚪',
    taste: 'savory',
    healthy: true,
  },
  {
    id: 'chili',
    en: 'Chili',
    teScript: 'మిరపకాయ',
    teTranslit: 'Mirapakāya',
    colorEn: 'green',
    colorTeScript: 'ఆకుపచ్చ',
    colorTeTranslit: 'ākupacca',
    colorHex: '#22c55e',
    emoji: '🌶️',
    taste: 'spicy',
    healthy: false,
  },
];

export const ANIMALS: AnimalItem[] = [
  {
    id: 'dog',
    en: 'Dog',
    teScript: 'కుక్క',
    teTranslit: 'Kukka',
    soundText: 'Bow wow! Woof woof!',
    emoji: '🐶',
    aliases: ['dog', 'puppy', 'bow', 'woof', 'kukka', 'కుక్క'],
  },
  {
    id: 'cow',
    en: 'Cow',
    teScript: 'ఆవు',
    teTranslit: 'Āvu',
    soundText: 'Moooo! Ambaa!',
    emoji: '🐮',
    aliases: ['cow', 'moo', 'avu', 'aavu', 'amba', 'ఆవు'],
  },
  {
    id: 'elephant',
    en: 'Elephant',
    teScript: 'ఏనుగు',
    teTranslit: 'Ēnugu',
    soundText: 'Paaa-wooo! Trumpet!',
    emoji: '🐘',
    aliases: ['elephant', 'enugu', 'yenugu', 'ఏనుగు'],
  },
  {
    id: 'lion',
    en: 'Lion',
    teScript: 'సింహం',
    teTranslit: 'Simham',
    soundText: 'Roooaaar!',
    emoji: '🦁',
    aliases: ['lion', 'roar', 'simham', 'సింహం'],
  },
  {
    id: 'duck',
    en: 'Duck',
    teScript: 'బాతు',
    teTranslit: 'Bātu',
    soundText: 'Quack quack quack!',
    emoji: '🦆',
    aliases: ['duck', 'quack', 'batu', 'baatu', 'బాతు'],
  },
  {
    id: 'cat',
    en: 'Cat',
    teScript: 'పిల్లి',
    teTranslit: 'Pilli',
    soundText: 'Meow meow!',
    emoji: '🐱',
    aliases: ['cat', 'kitty', 'meow', 'tom', 'pilli', 'పిల్లి'],
  },
];

export const BATH_BUBBLES: BubbleToken[] = [
  { id: 'te-a', display: 'అ', en: 'A! Amma!', teScript: 'అ, అమ్మ!', teTranslit: 'A — Amma!', color: '#f472b6' },
  { id: 'te-aa', display: 'ఆ', en: 'Aa! Aavu!', teScript: 'ఆ, ఆవు!', teTranslit: 'Aa — Āvu!', color: '#38bdf8' },
  { id: 'te-i', display: 'ఇ', en: 'I! Illu!', teScript: 'ఇ, ఇల్లు!', teTranslit: 'I — Illu!', color: '#a78bfa' },
  { id: 'en-a', display: 'A', en: 'A for Apple!', teScript: 'ఆపిల్!', teTranslit: 'A for Apple!', color: '#fb7185' },
  { id: 'en-b', display: 'B', en: 'B for Banana!', teScript: 'అరటిపండు!', teTranslit: 'B — Araṭipaṇḍu!', color: '#facc15' },
  { id: 'num-1', display: '1', en: 'One!', teScript: 'ఒకటి!', teTranslit: 'One — Okaṭi!', color: '#34d399' },
  { id: 'num-2', display: '2', en: 'Two!', teScript: 'రెండు!', teTranslit: 'Two — Reṇḍu!', color: '#60a5fa' },
  { id: 'num-3', display: '3', en: 'Three!', teScript: 'మూడు!', teTranslit: 'Three — Mūḍu!', color: '#fb923c' },
  { id: 'shape-star', display: '⭐', en: 'Star!', teScript: 'నక్షత్రం!', teTranslit: 'Star — Nakṣatram!', color: '#fde047' },
  { id: 'shape-heart', display: '❤️', en: 'Heart!', teScript: 'గుండె!', teTranslit: 'Heart!', color: '#f43f5e' },
];

export const COLORS_DICT = [
  { id: 'red', en: 'Red', teScript: 'ఎరుపు', teTranslit: 'Erupu', aliases: ['red', 'erupu', 'ఎరుపు'] },
  { id: 'yellow', en: 'Yellow', teScript: 'పసుపు', teTranslit: 'Pasupu', aliases: ['yellow', 'pasupu', 'పసుపు'] },
  { id: 'blue', en: 'Blue', teScript: 'నీలం', teTranslit: 'Nīlam', aliases: ['blue', 'neelam', 'nilam', 'నీలం'] },
  { id: 'green', en: 'Green', teScript: 'ఆకుపచ్చ', teTranslit: 'Ākupacca', aliases: ['green', 'akupacha', 'ఆకుపచ్చ'] },
];

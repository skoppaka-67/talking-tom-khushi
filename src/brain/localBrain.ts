import { ANIMALS, COLORS_DICT, FOODS, NUMBERS_1_TO_5 } from './bilingualDict';
import type { BrainContext, BrainProvider, BrainResponse } from './types';

function normalize(text: string): string {
  return text.toLowerCase().trim();
}

function includesAny(haystack: string, needles: string[]): boolean {
  return needles.some((n) => haystack.includes(n.toLowerCase()));
}

const PLAYFUL_PROMPTS: BrainResponse[] = [
  {
    utterance: {
      en: 'Haha, I love hearing your voice! Can you tell me what sound a dog makes?',
      teScript: 'భలే చెప్పావు! కుక్క ఎలా అరుస్తుంది?',
      teTranslit: 'Bhalē cheppāvu! Kukka elā arustundi?',
    },
    mood: 'excited',
    particles: 'sparkles',
  },
  {
    utterance: {
      en: 'Yay! You are so smart! Can you count to three with me? One, two, three!',
      teScript: 'సూపర్! నాతో పాటు లెక్కపెట్టు: ఒకటి, రెండు, మూడు!',
      teTranslit: 'Super! Nātō pāṭu lekkapeṭṭu: Okaṭi, reṇḍu, mūḍu!',
    },
    mood: 'proud',
    particles: 'stars',
  },
  {
    utterance: {
      en: 'Ooh, tell me more! What is your favorite fruit—apple or banana?',
      teScript: 'నీకు ఏ పండు ఇష్టం? ఆపిల్ ఆ లేక అరటిపండు ఆ?',
      teTranslit: 'Nīku ē paṇḍu iṣṭam? Apple ā lēka araṭipaṇḍu ā?',
    },
    mood: 'happy',
    particles: 'hearts',
  },
];

let fallbackCursor = 0;

export class LocalBilingualBrain implements BrainProvider {
  respond(transcript: string, context: BrainContext): BrainResponse {
    const clean = normalize(transcript);
    const name = context.childName?.trim() || 'Khushi';
    const nameTe = name.toLowerCase() === 'khushi' ? 'ఖుషి' : name;

    // 0. Child's own name!
    if (includesAny(clean, ['khushi', 'kushi', 'ఖుషి', name.toLowerCase()])) {
      return {
        utterance: {
          en: `${name}! Yay! You are my best friend, ${name}!`,
          teScript: `${nameTe}! ఎంత మంచి పేరు! నువ్వు నా బెస్ట్ ఫ్రెండ్ ${nameTe}!`,
          teTranslit: `${name}! Enta manchi pēru! Nuvvu nā best friend ${name}!`,
        },
        mood: 'excited',
        particles: 'hearts',
        wordTag: `${name} (${nameTe})`,
        starReward: 1,
      };
    }

    // 1. Greetings
    if (includesAny(clean, ['hi', 'hello', 'hey', 'tom', 'namaste', 'నమస్తే', 'హలో', 'హాయ్'])) {
      return {
        utterance: {
          en: `Hello ${name}! I am Tom! Let us play and learn together!`,
          teScript: `నమస్తే ${nameTe}! నేను టామ్! మనం కలిసి ఆడుకుందామా?`,
          teTranslit: `Namastē ${name}! Nēnu Tom! Manam kalisi āḍukundāmā?`,
        },
        mood: 'excited',
        particles: 'hearts',
        wordTag: 'Namaste / Hello',
        starReward: 1,
      };
    }

    // 2. Family words (Amma, Nanna, Mama, Papa)
    if (includesAny(clean, ['amma', 'mom', 'mama', 'mummy', 'అమ్మ'])) {
      return {
        utterance: {
          en: 'Amma! We love Amma so much!',
          teScript: 'అమ్మ! అమ్మ అంటే మనకు చాలా ఇష్టం కదా!',
          teTranslit: 'Amma! Amma aṇṭē manaku chālā iṣṭam kadā!',
        },
        mood: 'happy',
        particles: 'hearts',
        wordTag: 'Amma (అమ్మ)',
        starReward: 1,
      };
    }
    if (includesAny(clean, ['nanna', 'dad', 'daddy', 'papa', 'నాన్న'])) {
      return {
        utterance: {
          en: 'Nanna! Give Nanna a big hug!',
          teScript: 'నాన్న! నాన్నకు పెద్ద హగ్ ఇవ్వు!',
          teTranslit: 'Nānna! Nānnaku pedda hug ivvu!',
        },
        mood: 'happy',
        particles: 'hearts',
        wordTag: 'Nanna (నాన్న)',
        starReward: 1,
      };
    }

    // 3. Love / Empathy / Thank you
    if (includesAny(clean, ['love you', 'love', 'hug', 'kiss', 'thank', 'sorry', 'ప్రేమ'])) {
      return {
        utterance: {
          en: 'Aww, I love you too! You have such a kind heart!',
          teScript: 'నేను కూడా నిన్ను చాలా ప్రేమిస్తున్నాను! నువ్వు బంగారం!',
          teTranslit: 'Nēnu kūḍā ninnu chālā prēmistunnānu! Nuvvu bangāram!',
        },
        mood: 'happy',
        particles: 'hearts',
        wordTag: 'Kindness',
        starReward: 1,
      };
    }

    // 4. Song / Rhyme request
    if (includesAny(clean, ['song', 'sing', 'rhyme', 'twinkle', 'chitti', 'పాట', 'చిట్టి'])) {
      return {
        utterance: {
          en: 'Chitti chilakamma, amma kottinda! Twinkle twinkle little star!',
          teScript: 'చిట్టి చిలకమ్మా, అమ్మ కొట్టిందా? తోటకెళ్ళావా, పండు తెచ్చావా?',
          teTranslit: 'Chiṭṭi chilakammā, amma koṭṭindā? Tōṭakeḷḷāvā, paṇḍu techchāvā?',
        },
        mood: 'excited',
        particles: 'stars',
        wordTag: 'Chitti Chilakamma',
        starReward: 1,
      };
    }

    // 5. Animals
    for (const animal of ANIMALS) {
      if (includesAny(clean, animal.aliases)) {
        return {
          utterance: {
            en: `Yes! ${animal.en}! ${animal.soundText}`,
            teScript: `భలే! అది ${animal.teScript}!`,
            teTranslit: `Bhalē! Adi ${animal.teTranslit}!`,
          },
          mood: 'excited',
          particles: 'stars',
          wordTag: `${animal.en} (${animal.teScript})`,
          starReward: 1,
        };
      }
    }

    // 6. Foods
    for (const food of FOODS) {
      if (includesAny(clean, [food.id, food.en, food.teScript, food.teTranslit])) {
        return {
          utterance: {
            en: `Yummy ${food.en}! It is ${food.colorEn}!`,
            teScript: `వావ్, ${food.teScript}! ఇది ${food.colorTeScript} రంగులో ఉంటుంది!`,
            teTranslit: `Wow, ${food.teTranslit}! Idi ${food.colorTeTranslit} rangulō uṇṭundi!`,
          },
          mood: 'eating',
          particles: 'sparkles',
          wordTag: `${food.en} (${food.teScript})`,
          starReward: 1,
        };
      }
    }

    // 7. Colors
    for (const color of COLORS_DICT) {
      if (includesAny(clean, color.aliases)) {
        return {
          utterance: {
            en: `Great job! ${color.en} color!`,
            teScript: `సూపర్! ${color.teScript} రంగు!`,
            teTranslit: `Super! ${color.teTranslit} rangu!`,
          },
          mood: 'proud',
          particles: 'sparkles',
          wordTag: `${color.en} (${color.teScript})`,
          starReward: 1,
        };
      }
    }

    // 8. Numbers 1-5
    for (const num of NUMBERS_1_TO_5) {
      if (
        includesAny(clean, [
          String(num.value),
          num.en.toLowerCase(),
          num.teScript,
          num.teTranslit.toLowerCase(),
        ])
      ) {
        return {
          utterance: {
            en: `Number ${num.en}! High five!`,
            teScript: `${num.teScript}! భలే లెక్కపెట్టావు!`,
            teTranslit: `${num.teTranslit}! Bhalē lekkapeṭṭāvu!`,
          },
          mood: 'proud',
          particles: 'stars',
          wordTag: `${num.value} (${num.teScript})`,
          starReward: 1,
        };
      }
    }

    // 9. Sleep / Goodnight
    if (includesAny(clean, ['sleep', 'night', 'goodnight', 'bye', 'నిద్ర', 'బై'])) {
      return {
        utterance: {
          en: 'Goodnight sweetie! Sweet dreams!',
          teScript: 'శుభరాత్రి! హాయిగా నిద్రపో!',
          teTranslit: 'Śubharātri! Hāyigā nidrapō!',
        },
        mood: 'sleepy',
        particles: 'stars',
        wordTag: 'Goodnight (శుభరాత్రి)',
      };
    }

    // 10. Room-aware playful encouragement fallback
    if (context.room === 'kitchen') {
      return {
        utterance: {
          en: 'Yum yum! I am hungry! Tap a yummy fruit to feed me!',
          teScript: 'నాకు ఆకలిగా ఉంది! నాకు పండు తినిపిస్తావా?',
          teTranslit: 'Nāku ākaligā undi! Nāku paṇḍu tinipistāvā?',
        },
        mood: 'happy',
      };
    }

    if (context.room === 'bathroom') {
      return {
        utterance: {
          en: 'Splash splash! Pop the bubbles and wash clean!',
          teScript: 'సబ్బుతో శుభ్రంగా కడుక్కుందాం! బబుల్స్ పగలగొట్టు!',
          teTranslit: 'Sabbutō śubhrangā kaḍukkundām! Bubbles pagalgoṭṭu!',
        },
        mood: 'giggle',
        particles: 'bubbles',
      };
    }

    const prompt = PLAYFUL_PROMPTS[fallbackCursor % PLAYFUL_PROMPTS.length];
    fallbackCursor += 1;
    const spoken = transcript.trim();
    if (spoken.length >= 2 && spoken.length <= 40) {
      return {
        ...prompt,
        utterance: {
          en: `Ooh, "${spoken}"! ${prompt.utterance.en}`,
          teScript: `భలే చెప్పావు ${nameTe}! ${prompt.utterance.teScript ?? ''}`.trim(),
          teTranslit: `Bhalē cheppāvu ${name}! ${prompt.utterance.teTranslit ?? ''}`.trim(),
        },
      };
    }
    return prompt;
  }
}

export const localBrain = new LocalBilingualBrain();

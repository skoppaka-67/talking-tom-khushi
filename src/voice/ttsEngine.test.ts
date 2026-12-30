import { describe, expect, it } from 'vitest';
import { buildSegmentsForMix, splitTenglishSegments } from './ttsEngine';

describe('ttsEngine Tenglish chunker', () => {
  it('splits mixed English and Telugu Unicode into ordered language segments', () => {
    const segs = splitTenglishSegments('Hello! నమస్తే చిట్టి తల్లి! Yay!');
    expect(segs).toEqual([
      { lang: 'en-IN', text: 'Hello!' },
      { lang: 'te-IN', text: 'నమస్తే చిట్టి తల్లి!' },
      { lang: 'en-IN', text: 'Yay!' },
    ]);
  });

  it('handles pure English and empty strings cleanly', () => {
    expect(splitTenglishSegments('One, two, three!')).toEqual([
      { lang: 'en-IN', text: 'One, two, three!' },
    ]);
    expect(splitTenglishSegments('   ')).toEqual([]);
  });

  it('speaks either English only or Telugu only, never both at once', () => {
    const utterance = {
      en: 'Red apple!',
      teScript: 'ఎర్ర ఆపిల్!',
    };

    const englishOnly = buildSegmentsForMix(utterance, 'english');
    expect(englishOnly).toEqual([{ lang: 'en-IN', text: 'Red apple!' }]);

    const teluguOnly = buildSegmentsForMix(utterance, 'telugu');
    expect(teluguOnly).toEqual([{ lang: 'te-IN', text: 'ఎర్ర ఆపిల్!' }]);
  });
});

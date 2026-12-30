import { describe, expect, it } from 'vitest';
import {
  generateKitchenChallenge,
  generateOddOneOutPuzzle,
  generatePatternPuzzle,
  generateShapePuzzle,
  generateSoundSafariPuzzle,
  getKitchenChallengePrompt,
} from './curriculum';

describe('Age-3 Curriculum Generators', () => {
  it('generates valid kitchen counting challenges (1-3 healthy foods)', () => {
    for (let i = 0; i < 6; i++) {
      const ch = generateKitchenChallenge(i);
      expect(ch.targetCount).toBeGreaterThanOrEqual(1);
      expect(ch.targetCount).toBeLessThanOrEqual(3);
      expect(ch.targetFoodId).not.toBe('chili');
      const prompt = getKitchenChallengePrompt(ch);
      expect(prompt.en.length).toBeGreaterThan(5);
      expect(prompt.teScript?.length).toBeGreaterThan(5);
    }
  });

  it('generates valid ABAB pattern puzzles with answer included in choices', () => {
    const p = generatePatternPuzzle(0);
    expect(p.sequence).toHaveLength(3);
    expect(p.sequence[0].label).toBe(p.sequence[2].label);
    expect(p.choices.some((c) => c.label === p.answer.label)).toBe(true);
  });

  it('generates valid odd-one-out puzzles with exactly one odd item', () => {
    const p = generateOddOneOutPuzzle(1);
    expect(p.items).toHaveLength(4);
    expect(p.items.filter((x) => x.isOdd)).toHaveLength(1);
  });

  it('generates valid sound safari and shape puzzles', () => {
    const safari = generateSoundSafariPuzzle(2);
    expect(safari.choices.some((c) => c.id === safari.target.id)).toBe(true);

    const shape = generateShapePuzzle(0);
    expect(shape.choices.some((c) => c.id === shape.target.id)).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { localBrain } from './localBrain';

describe('LocalBilingualBrain', () => {
  it('recognizes greetings in English and Telugu', () => {
    const enRes = localBrain.respond('Hello Tom', { room: 'living' });
    expect(enRes.mood).toBe('excited');
    expect(enRes.utterance.teScript).toContain('నమస్తే');

    const teRes = localBrain.respond('నమస్తే', { room: 'living' });
    expect(teRes.starReward).toBe(1);
  });

  it('recognizes animals in both English and Telugu', () => {
    const dogRes = localBrain.respond('kukka', { room: 'living' });
    expect(dogRes.utterance.en).toContain('Dog');
    expect(dogRes.utterance.teScript).toContain('కుక్క');

    const elephantRes = localBrain.respond('ఏనుగు', { room: 'living' });
    expect(elephantRes.utterance.en).toContain('Elephant');
  });

  it('recognizes family words, numbers, and colors', () => {
    expect(localBrain.respond('Amma', { room: 'living' }).wordTag).toContain('Amma');
    expect(localBrain.respond('రెండు', { room: 'living' }).utterance.en).toContain('Two');
    expect(localBrain.respond('red', { room: 'living' }).utterance.teScript).toContain('ఎరుపు');
  });

  it('gives room-aware encouragement on unknown babble', () => {
    const kitchenRes = localBrain.respond('blablabla', { room: 'kitchen' });
    expect(kitchenRes.utterance.en.toLowerCase()).toContain('hungry');

    const bathRes = localBrain.respond('blablabla', { room: 'bathroom' });
    expect(bathRes.particles).toBe('bubbles');
  });
});

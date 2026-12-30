import { beforeEach, describe, expect, it } from 'vitest';
import { useGameStore } from './useGameStore';

describe('useGameStore', () => {
  beforeEach(() => {
    useGameStore.setState({
      room: 'living',
      activeGame: 'none',
      stars: 0,
      recentPokeCount: 0,
      lastPokeTime: 0,
      needs: { hunger: 50, cleanliness: 50, energy: 50 },
      isBedtimeWindDown: false,
    });
  });

  it('triggers gentle-hands empathy redirect on 3 rapid pokes', () => {
    const store = useGameStore.getState();
    expect(store.registerPoke().isGentleRedirect).toBe(false);
    expect(store.registerPoke().isGentleRedirect).toBe(false);
    expect(store.registerPoke().isGentleRedirect).toBe(true);
  });

  it('clamps needs between 0 and 100 and awards stars', () => {
    const store = useGameStore.getState();
    store.updateNeeds({ hunger: 80, cleanliness: -100 });
    expect(useGameStore.getState().needs.hunger).toBe(100);
    expect(useGameStore.getState().needs.cleanliness).toBe(0);

    store.addStars(2);
    expect(useGameStore.getState().stars).toBe(2);
  });

  it('switches rooms and resets active mini-game', () => {
    const store = useGameStore.getState();
    store.setActiveGame('pattern');
    store.setRoom('kitchen');
    expect(useGameStore.getState().room).toBe('kitchen');
    expect(useGameStore.getState().activeGame).toBe('none');
  });

  it('caps kitchen fedCount at targetCount so over-feeding does not exceed goal', () => {
    const store = useGameStore.getState();
    store.setKitchenChallenge({ targetFoodId: 'apple', targetCount: 2, fedCount: 0 });
    store.incrementKitchenFed();
    store.incrementKitchenFed();
    store.incrementKitchenFed();
    expect(useGameStore.getState().kitchenChallenge.fedCount).toBe(2);
  });
});

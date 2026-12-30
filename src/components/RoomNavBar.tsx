import { useGameStore, type RoomId } from '../store/useGameStore';
import { tomSpeak } from '../voice/speakHelper';
import { getKitchenChallengePrompt } from '../brain/curriculum';
import { sfxEngine } from '../voice/sfxEngine';

const ROOMS: { id: RoomId; emoji: string; label: string; color: string; needKey?: 'hunger' | 'cleanliness' | 'energy' }[] = [
  { id: 'living', emoji: '🏠', label: 'Play', color: 'from-indigo-400 to-indigo-500' },
  { id: 'kitchen', emoji: '🍎', label: 'Eat', color: 'from-orange-400 to-amber-500', needKey: 'hunger' },
  { id: 'bathroom', emoji: '🛁', label: 'Bath', color: 'from-sky-400 to-cyan-500', needKey: 'cleanliness' },
  { id: 'bedroom', emoji: '🌙', label: 'Sleep', color: 'from-violet-500 to-purple-600', needKey: 'energy' },
];

export function RoomNavBar() {
  const room = useGameStore((s) => s.room);
  const needs = useGameStore((s) => s.needs);
  const setRoom = useGameStore((s) => s.setRoom);
  const kitchenChallenge = useGameStore((s) => s.kitchenChallenge);

  const handleRoomSelect = (nextRoom: RoomId) => {
    sfxEngine.playPop();
    setRoom(nextRoom);

    if (nextRoom === 'kitchen') {
      tomSpeak(getKitchenChallengePrompt(kitchenChallenge), { mood: 'happy' });
    } else if (nextRoom === 'bathroom') {
      tomSpeak(
        {
          en: 'Bath time! First potty, then soap, then water, then towel! Pop the bubbles too!',
          teScript: 'స్నానం చేద్దామా? ముందు సబ్బు, తర్వాత నీళ్ళు, తర్వాత టవల్!',
          teTranslit: 'Snānam chēddāmā? Mundu sabbu, tarvāta nīḷḷu, tarvāta towel!',
        },
        { mood: 'happy', particles: 'bubbles' }
      );
    } else if (nextRoom === 'bedroom') {
      tomSpeak(
        {
          en: 'Cozy bedroom! Turn off the light to count shiny stars!',
          teScript: 'లైట్ ఆఫ్ చేసి నక్షత్రాలు లెక్కపెడదామా?',
          teTranslit: 'Light off chēsi nakṣatrālu lekkapeḍadāmā?',
        },
        { mood: 'sleepy' }
      );
    } else {
      tomSpeak(
        {
          en: 'Playroom! Pick a fun game or talk to me!',
          teScript: 'ఆడుకుందామా? నాతో మాట్లాడు లేదా గేమ్ ఎంచుకో!',
          teTranslit: 'Āḍukundāmā? Nātō māṭlāḍu lēdā game enchuko!',
        },
        { mood: 'excited' }
      );
    }
  };

  return (
    <nav className="fixed bottom-3 inset-x-3 z-20 mx-auto max-w-md flex items-center justify-around gap-2 rounded-3xl bg-white/90 p-2 shadow-xl backdrop-blur-md border-2 border-white">
      {ROOMS.map((r) => {
        const active = room === r.id;
        const needVal = r.needKey ? needs[r.needKey] : null;
        return (
          <button
            key={r.id}
            onClick={() => handleRoomSelect(r.id)}
            className={`relative flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-all active:scale-95 ${
              active
                ? `bg-gradient-to-b ${r.color} text-white shadow-lg -translate-y-1`
                : 'bg-slate-100/80 text-slate-700 hover:bg-slate-200/70'
            }`}
            aria-label={r.label}
          >
            <span className="text-2xl leading-none">{r.emoji}</span>
            <span className="text-[11px] font-extrabold mt-1">{r.label}</span>
            {needVal !== null && (
              <div className="w-10 h-1.5 bg-black/15 rounded-full mt-1 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    needVal < 35 ? 'bg-rose-400' : 'bg-emerald-300'
                  }`}
                  style={{ width: `${needVal}%` }}
                />
              </div>
            )}
          </button>
        );
      })}
    </nav>
  );
}

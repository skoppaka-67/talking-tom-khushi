import { useMemo, useState } from 'react';
import { Settings, X, Volume2, RotateCcw } from 'lucide-react';
import { useGameStore, type LanguageMix } from '../store/useGameStore';
import { ttsEngine } from '../voice/ttsEngine';
import { sfxEngine } from '../voice/sfxEngine';

export function ParentDashboard() {
  const [open, setOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [answerInput, setAnswerInput] = useState('');

  const parentSettings = useGameStore((s) => s.parentSettings);
  const progress = useGameStore((s) => s.progress);
  const stars = useGameStore((s) => s.stars);
  const updateParentSettings = useGameStore((s) => s.updateParentSettings);
  const resetSessionTimer = useGameStore((s) => s.resetSessionTimer);

  const gateProblem = useMemo(() => ({ a: 6, b: 5, sum: 11 }), []);
  const voices = useMemo(() => (open ? ttsEngine.getAvailableVoices() : { en: null, te: null, all: [] }), [open]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(answerInput.trim()) === gateProblem.sum) {
      setUnlocked(true);
      setAnswerInput('');
    }
  };

  const handleClose = () => {
    setOpen(false);
    setUnlocked(false);
    setAnswerInput('');
  };

  const handleTestVoice = () => {
    ttsEngine.speak(
      {
        en: 'Hello! I am Tom! Let us learn English and Telugu together!',
        teScript: 'నమస్తే! నేను టామ్! మనం కలిసి ఆడుకుందాం!',
        teTranslit: 'Namaste! Nenu Tom! Manam kalisi adukundam!',
      },
      {
        mix: parentSettings.languageMix,
        rate: parentSettings.voiceRate,
        pitch: parentSettings.voicePitch,
      }
    );
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed top-3 right-3 z-30 w-10 h-10 rounded-full bg-white/75 backdrop-blur-md shadow flex items-center justify-center text-slate-600 hover:bg-white active:scale-95"
        aria-label="Parent Settings"
      >
        <Settings className="w-5 h-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-slate-800">Parent Zone 🔒</h2>
              <button
                onClick={handleClose}
                className="rounded-full bg-slate-100 p-2 text-slate-600"
                aria-label="Close Parent Zone"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!unlocked ? (
              <form onSubmit={handleUnlock} className="space-y-4">
                <p className="text-sm text-slate-600">
                  Grown-up check: What is <strong>{gateProblem.a} + {gateProblem.b}</strong>?
                </p>
                <input
                  type="number"
                  inputMode="numeric"
                  value={answerInput}
                  onChange={(e) => setAnswerInput(e.target.value)}
                  placeholder="Enter answer"
                  className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-lg font-bold focus:border-indigo-500 focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-indigo-600 py-3 font-bold text-white shadow active:scale-98"
                >
                  Unlock Parent Zone
                </button>
              </form>
            ) : (
              <div className="space-y-5 text-sm">
                {/* Progress Summary */}
                <div className="rounded-2xl bg-indigo-50 p-4 border border-indigo-100">
                  <h3 className="font-extrabold text-indigo-900 mb-2">Learning Progress (Local Only)</h3>
                  <div className="grid grid-cols-3 gap-2 text-center mb-3">
                    <div className="rounded-xl bg-white p-2 shadow-xs">
                      <div className="text-xl font-black text-amber-500">⭐ {stars}</div>
                      <div className="text-[11px] text-slate-500">Stars</div>
                    </div>
                    <div className="rounded-xl bg-white p-2 shadow-xs">
                      <div className="text-xl font-black text-emerald-600">{progress.gamesCompleted}</div>
                      <div className="text-[11px] text-slate-500">Puzzles</div>
                    </div>
                    <div className="rounded-xl bg-white p-2 shadow-xs">
                      <div className="text-xl font-black text-indigo-600">{progress.wordsPracticed.length}</div>
                      <div className="text-[11px] text-slate-500">Words</div>
                    </div>
                  </div>
                  {progress.wordsPracticed.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {progress.wordsPracticed.slice(-10).map((w) => (
                        <span
                          key={w}
                          className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-indigo-700 border border-indigo-100"
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Child's Name */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">Child's Name</label>
                  <input
                    type="text"
                    value={parentSettings.childName}
                    onChange={(e) => updateParentSettings({ childName: e.target.value })}
                    placeholder="Khushi"
                    className="w-full rounded-xl border-2 border-slate-200 px-3.5 py-2 text-sm font-bold text-slate-800 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Language Selector */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">Speaking Language</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'english', label: 'English' },
                        { id: 'telugu', label: 'తెలుగు (Telugu)' },
                      ] as { id: LanguageMix; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => updateParentSettings({ languageMix: opt.id })}
                        className={`rounded-xl py-2.5 px-3 text-xs font-bold border-2 ${
                          parentSettings.languageMix === opt.id
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Voice Tuning & Tester */}
                <div className="space-y-3 rounded-2xl bg-slate-50 p-3.5 border border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700">Zero-Cost Device Voices</span>
                    <button
                      onClick={handleTestVoice}
                      className="flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Test Voice
                    </button>
                  </div>
                  <div className="text-xs text-slate-500 space-y-0.5">
                    <div>English: {voices.en ? `${voices.en.name} (${voices.en.lang})` : 'Browser default'}</div>
                    <div>
                      Telugu: {voices.te ? `${voices.te.name} (${voices.te.lang})` : 'Phonetic fallback (install te-IN voice in OS settings for native Telugu)'}
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-600">
                      <span>Speech Speed</span>
                      <span>{parentSettings.voiceRate.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.7"
                      max="1.2"
                      step="0.05"
                      value={parentSettings.voiceRate}
                      onChange={(e) => updateParentSettings({ voiceRate: Number(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-600">
                      <span>Tom Pitch</span>
                      <span>{parentSettings.voicePitch.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.9"
                      max="1.6"
                      step="0.05"
                      value={parentSettings.voicePitch}
                      onChange={(e) => updateParentSettings({ voicePitch: Number(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                </div>

                {/* Screen Time Wind-down */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-700">Gentle Bedtime Timer</div>
                    <div className="text-xs text-slate-500">Tom gets sleepy when time is up</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={parentSettings.sessionLimitMinutes}
                      onChange={(e) => updateParentSettings({ sessionLimitMinutes: Number(e.target.value) })}
                      className="rounded-xl border-2 border-slate-200 px-2.5 py-1.5 text-xs font-bold"
                    >
                      <option value={0}>Off</option>
                      <option value={10}>10 min</option>
                      <option value={15}>15 min</option>
                      <option value={20}>20 min</option>
                    </select>
                    <button
                      onClick={resetSessionTimer}
                      className="rounded-xl bg-slate-100 p-2 text-slate-600"
                      title="Reset timer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Sound Effects Toggle */}
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700">Playful Sound Effects</span>
                  <input
                    type="checkbox"
                    checked={parentSettings.soundEffects}
                    onChange={(e) => {
                      sfxEngine.enabled = e.target.checked;
                      updateParentSettings({ soundEffects: e.target.checked });
                    }}
                    className="w-5 h-5 accent-indigo-600"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

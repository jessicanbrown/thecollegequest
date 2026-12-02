import React, { useState } from 'react';
import { MAJORS } from '../game/data';
import { MajorId } from '../game/types';

interface CharacterSetupProps {
  onComplete: (
    playerName: string,
    majorId: MajorId,
    dormmates: [string, string, string]
  ) => void;
  onBack: () => void;
}

const MAJOR_LIST: MajorId[] = ['cs', 'art', 'premed', 'undecided'];

export const CharacterSetup: React.FC<CharacterSetupProps> = ({ onComplete, onBack }) => {
  const [playerName, setPlayerName] = useState('');
  const [majorId, setMajorId] = useState<MajorId>('undecided');
  const [mate1, setMate1] = useState('');
  const [mate2, setMate2] = useState('');
  const [mate3, setMate3] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim()) {
      setError('Please enter your student name before enrolling.');
      return;
    }
    if (!mate1.trim() || !mate2.trim() || !mate3.trim()) {
      setError('Please name all 3 dormmates in your study group.');
      return;
    }
    setError('');
    onComplete(playerName.trim(), majorId, [mate1.trim(), mate2.trim(), mate3.trim()]);
  };

  return (
    <main className="min-h-screen bg-black text-[#33FF33] flex flex-col items-center justify-center p-4 sm:p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-4xl crt-frame p-5 sm:p-8 space-y-6"
      >
        <div className="flex items-center justify-between border-b border-[#198019] pb-3">
          <h1 className="font-pixel text-sm sm:text-base text-[#FFB000]">
            REGISTRAR OFFICE — STUDENT SETUP
          </h1>
          <button
            type="button"
            onClick={onBack}
            className="pixel-btn-amber px-3 py-1.5 font-pixel text-[10px] whitespace-nowrap"
          >
            BACK
          </button>
        </div>

        {/* Student Name */}
        <div className="space-y-2">
          <label htmlFor="player-name" className="block font-pixel text-xs text-[#FFB000]">
            1. YOUR STUDENT NAME
          </label>
          <input
            id="player-name"
            type="text"
            autoComplete="off"
            maxLength={24}
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Enter your name..."
            className="w-full sm:w-96 bg-black border-2 border-[#33FF33] px-3 py-2 text-2xl text-[#33FF33] focus:border-[#FFB000]"
          />
        </div>

        {/* Major Selection */}
        <div className="space-y-3">
          <div className="font-pixel text-xs text-[#FFB000]">
            2. DECLARE YOUR MAJOR (SETS STARTING CASH &amp; DIFFICULTY)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {MAJOR_LIST.map((id) => {
              const m = MAJORS[id];
              const selected = majorId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMajorId(id)}
                  aria-pressed={selected}
                  className={`text-left p-4 border-2 transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#FFB000] bg-[#141000] text-[#FFB000]'
                      : 'border-[#198019] bg-black text-[#33FF33] hover:border-[#33FF33]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-pixel text-xs">
                      {selected ? '[X] ' : '[ ] '}
                      {m.name}
                    </span>
                    <span className="text-base tabular-nums font-bold">
                      ${m.startingCash}
                    </span>
                  </div>
                  <p className="text-lg opacity-95 mb-2">{m.tagline}</p>
                  <div className="text-base opacity-85 tabular-nums">
                    Difficulty: {m.difficultyLabel} · Start GPA: {m.startingGpa.toFixed(2)} · Sanity: {m.startingSanity}%
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Dormmates */}
        <div className="space-y-2">
          <div className="font-pixel text-xs text-[#FFB000]">
            3. NAME YOUR 3 DORMMATES / STUDY GROUP MEMBERS
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="mate-1" className="block text-base text-[#33FF33] mb-1">
                Dormmate 1
              </label>
              <input
                id="mate-1"
                type="text"
                autoComplete="off"
                maxLength={18}
                value={mate1}
                onChange={(e) => setMate1(e.target.value)}
                placeholder="Name 1..."
                className="w-full bg-black border-2 border-[#33FF33] px-3 py-1.5 text-xl text-[#33FF33] focus:border-[#FFB000]"
              />
            </div>
            <div>
              <label htmlFor="mate-2" className="block text-base text-[#33FF33] mb-1">
                Dormmate 2
              </label>
              <input
                id="mate-2"
                type="text"
                autoComplete="off"
                maxLength={18}
                value={mate2}
                onChange={(e) => setMate2(e.target.value)}
                placeholder="Name 2..."
                className="w-full bg-black border-2 border-[#33FF33] px-3 py-1.5 text-xl text-[#33FF33] focus:border-[#FFB000]"
              />
            </div>
            <div>
              <label htmlFor="mate-3" className="block text-base text-[#33FF33] mb-1">
                Dormmate 3
              </label>
              <input
                id="mate-3"
                type="text"
                autoComplete="off"
                maxLength={18}
                value={mate3}
                onChange={(e) => setMate3(e.target.value)}
                placeholder="Name 3..."
                className="w-full bg-black border-2 border-[#33FF33] px-3 py-1.5 text-xl text-[#33FF33] focus:border-[#FFB000]"
              />
            </div>
          </div>
        </div>

        {error && (
          <div role="alert" className="border-2 border-[#FFB000] p-3 text-[#FFB000] text-lg">
            ERROR: {error}
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-[#198019]">
          <button
            type="submit"
            className="pixel-btn px-6 py-3 font-pixel text-xs sm:text-sm whitespace-nowrap"
          >
            VISIT CAMPUS BOOKSTORE &gt;
          </button>
        </div>
      </form>
    </main>
  );
};

import React, { useEffect } from 'react';
import { PixelSceneViewport } from './PixelSceneViewport';

interface TitleScreenProps {
  onStart: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStart,
  muted,
  onToggleMute,
}) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onStart]);

  return (
    <main className="min-h-screen bg-black text-[#33FF33] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-4xl crt-frame p-4 sm:p-6 space-y-4">
        {/* Top bar minimal utility */}
        <div className="flex items-center justify-between border-b border-[#198019] pb-2">
          <span className="font-pixel text-[11px] text-[#FFB000] tracking-wider">
            DISK 1 // 1985 CAMPUS EDITION
          </span>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute 8-bit audio' : 'Mute 8-bit audio'}
            className="pixel-btn-amber px-3 py-1.5 font-pixel text-[10px] whitespace-nowrap shrink-0"
          >
            {muted ? 'SOUND: OFF [M]' : 'SOUND: ON [M]'}
          </button>
        </div>

        {/* Pixel Title Emblem & Scene */}
        <div className="text-center">
          <svg
            viewBox="0 0 640 88"
            className="w-full max-w-2xl mx-auto h-auto"
            role="img"
            aria-label="THE COLLEGE QUEST"
          >
            <rect x="4" y="4" width="632" height="80" fill="#000000" stroke="#33FF33" strokeWidth="4" />
            <rect x="10" y="10" width="620" height="68" fill="none" stroke="#FFB000" strokeWidth="2" />
            <text
              x="320"
              y="44"
              textAnchor="middle"
              fill="#33FF33"
              fontFamily="'Press Start 2P', monospace"
              fontSize="26"
            >
              THE COLLEGE QUEST
            </text>
            <text
              x="320"
              y="68"
              textAnchor="middle"
              fill="#FFB000"
              fontFamily="'VT323', monospace"
              fontSize="20"
              letterSpacing="3"
            >
              SURVIVE 8 SEMESTERS FROM FRESHMAN FALL TO GRADUATION
            </text>
          </svg>
        </div>

        <PixelSceneViewport
          scene="title"
          semesterLabel="QUAD ENTRANCE"
          caption="8 SEMESTERS · 1 DIPLOMA · ZERO MERCY"
        />

        {/* Concise Rules Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-y border-[#198019] py-3 text-lg">
          <div className="space-y-1">
            <div className="font-pixel text-[10px] text-[#FFB000]">1. GEAR UP</div>
            <p className="text-[#33FF33]">
              Pick your Major, name 3 dormmates, and stock up on Ramen, Cold Brew, Textbooks, and Meds.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-pixel text-[10px] text-[#FFB000]">2. SURVIVE 8 TERMS</div>
            <p className="text-[#33FF33]">
              Balance GPA, Cash, Health, and Sanity. Two semesters below 2.00 GPA means expulsion!
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-pixel text-[10px] text-[#FFB000]">3. WALK THE STAGE</div>
            <p className="text-[#33FF33]">
              Endure random campus plagues, dodge scooters in mini-games, and earn your pixel diploma.
            </p>
          </div>
        </div>

        {/* Primary CTA */}
        <div className="flex flex-col items-center gap-2.5 pt-1">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="pixel-btn px-8 py-3.5 font-pixel text-sm sm:text-base tracking-wider whitespace-nowrap"
          >
            &gt; START NEW QUEST &lt;
          </button>
          <p className="text-base text-[#FFB000] tracking-wide">
            ENTER / SPACE Start · M Mute Audio · 1-3 Quick Choices
          </p>
        </div>
      </div>
    </main>
  );
};

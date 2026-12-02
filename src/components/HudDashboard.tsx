import React, { useEffect, useState } from 'react';
import { MAJORS, SEMESTERS } from '../game/data';
import { GameState } from '../game/types';

interface HudDashboardProps {
  state: GameState;
  muted: boolean;
  onToggleMute: () => void;
  onResetRun: () => void;
}

function PixelBar({ value, warnBelow = 30 }: { value: number; warnBelow?: number }) {
  const filled = Math.max(0, Math.min(10, Math.round(value / 10)));
  const isLow = value <= warnBelow;
  return (
    <div className="flex items-center gap-1" aria-hidden="true">
      {Array.from({ length: 10 }).map((_, idx) => (
        <span
          key={idx}
          className={`inline-block w-2 h-3 border ${
            idx < filled
              ? isLow
                ? 'bg-[#FFB000] border-[#FFB000]'
                : 'bg-[#33FF33] border-[#33FF33]'
              : 'bg-black border-[#198019]'
          }`}
        />
      ))}
    </div>
  );
}

export const HudDashboard: React.FC<HudDashboardProps> = ({
  state,
  muted,
  onToggleMute,
  onResetRun,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const semDef = SEMESTERS[state.semester - 1];
  const major = MAJORS[state.majorId];
  const isGpaLow = state.gpa < 2.0;

  useEffect(() => {
    if (!confirmReset) return;
    const t = window.setTimeout(() => setConfirmReset(false), 3500);
    return () => window.clearTimeout(t);
  }, [confirmReset]);

  return (
    <section
      aria-label="Student Status Dashboard"
      className="crt-frame p-3 sm:p-4 bg-black space-y-3"
    >
      {/* Top Line: Student Identity & Utility Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#198019] pb-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-lg">
          <span className="font-pixel text-xs text-[#FFB000]">{state.playerName}</span>
          <span className="text-[#33FF33]">Major: {major.name}</span>
          <span className="text-[#33FF33]">Group: {state.dormmates.join(', ')}</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {state.onProbation && (
            <span className="font-pixel text-[10px] text-[#FFB000] animate-pixel-blink">
              [ACADEMIC PROBATION]
            </span>
          )}
          {state.hasDormPlague && (
            <span className="font-pixel text-[10px] text-[#FFB000] animate-pixel-blink">
              [DORM PLAGUE]
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
              } else {
                setConfirmReset(false);
                onResetRun();
              }
            }}
            className={`px-2.5 py-1 font-pixel text-[10px] whitespace-nowrap shrink-0 ${
              confirmReset ? 'pixel-btn-amber' : 'pixel-btn'
            }`}
          >
            {confirmReset ? 'CONFIRM RESET?' : 'NEW QUEST'}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            className="pixel-btn-amber px-2.5 py-1 font-pixel text-[10px] whitespace-nowrap shrink-0"
          >
            {muted ? 'MUTE: ON [M]' : 'MUTE: OFF [M]'}
          </button>
        </div>
      </div>

      {/* Primary Stat Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 tabular-nums">
        <div className="border border-[#198019] p-2">
          <div className="font-pixel text-[9px] text-[#FFB000] mb-1">SEMESTER</div>
          <div className="text-xl text-[#33FF33] font-bold" data-testid="hud-semester">
            {state.semester} / 8
          </div>
          <div className="text-sm text-[#33FF33] opacity-85 truncate">{semDef?.term}</div>
        </div>

        <div className={`border p-2 ${isGpaLow ? 'border-[#FFB000]' : 'border-[#198019]'}`}>
          <div className="font-pixel text-[9px] text-[#FFB000] mb-1">GPA</div>
          <div
            className={`text-xl font-bold ${isGpaLow ? 'text-[#FFB000]' : 'text-[#33FF33]'}`}
            data-testid="hud-gpa"
          >
            {state.gpa.toFixed(2)}
          </div>
          <div className="text-sm text-[#FFB000]">
            {isGpaLow ? 'BELOW 2.00!' : 'MIN 2.00 REQ'}
          </div>
        </div>

        <div className={`border p-2 ${state.cash <= 25 ? 'border-[#FFB000]' : 'border-[#198019]'}`}>
          <div className="font-pixel text-[9px] text-[#FFB000] mb-1">BANK ($)</div>
          <div
            className={`text-xl font-bold ${state.cash < 0 ? 'text-[#FFB000]' : 'text-[#33FF33]'}`}
            data-testid="hud-cash"
          >
            ${state.cash}
          </div>
          <div className="text-sm text-[#33FF33] opacity-85">
            {state.cash < 0 ? 'DEBT LIMIT -$300' : 'DINING & CASH'}
          </div>
        </div>

        <div className={`border p-2 ${state.health <= 30 ? 'border-[#FFB000]' : 'border-[#198019]'}`}>
          <div className="font-pixel text-[9px] text-[#FFB000] mb-1">HEALTH</div>
          <div className="text-xl text-[#33FF33] font-bold mb-1" data-testid="hud-health">
            {state.health}%
          </div>
          <PixelBar value={state.health} />
        </div>

        <div className={`border p-2 ${state.sanity <= 30 ? 'border-[#FFB000]' : 'border-[#198019]'}`}>
          <div className="font-pixel text-[9px] text-[#FFB000] mb-1">SANITY</div>
          <div className="text-xl text-[#33FF33] font-bold mb-1" data-testid="hud-sanity">
            {state.sanity}%
          </div>
          <PixelBar value={state.sanity} />
        </div>

        <div className="border border-[#198019] p-2">
          <div className="font-pixel text-[9px] text-[#FFB000] mb-1">SUPPLIES</div>
          <div className="grid grid-cols-2 gap-x-2 text-base text-[#33FF33]">
            <span>Ramen: {state.supplies.ramen}</span>
            <span>Brew: {state.supplies.coldbrew}</span>
            <span>Books: {state.supplies.textbooks}</span>
            <span>Meds: {state.supplies.meds}</span>
          </div>
        </div>
      </div>
    </section>
  );
};

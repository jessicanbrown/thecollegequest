import React from 'react';
import { MAJORS, SEMESTERS } from '../game/data';
import { calculateSurvivalRank } from '../game/engine';
import { GameState } from '../game/types';
import { PixelSceneViewport } from './PixelSceneViewport';

interface EndScreenProps {
  state: GameState;
  onPlayAgain: () => void;
}

export const EndScreen: React.FC<EndScreenProps> = ({ state, onPlayAgain }) => {
  const isVictory = state.gameOverCause === 'graduated';
  const major = MAJORS[state.majorId];
  const semDef = SEMESTERS[state.semester - 1];
  const rank = calculateSurvivalRank(state);

  return (
    <main className="min-h-screen bg-black text-[#33FF33] flex flex-col items-center justify-center p-4 sm:p-8">
      <div
        className={`w-full max-w-3xl p-6 sm:p-8 space-y-6 ${
          isVictory ? 'crt-frame' : 'crt-frame-amber'
        }`}
      >
        {isVictory ? (
          <>
            <PixelSceneViewport
              scene="graduation"
              semesterLabel="COMMENCEMENT CEREMONY"
              caption="CLASS OF 4 YEARS SURVIVED"
            />

            {/* Pixelated Diploma */}
            <div className="border-4 border-[#33FF33] p-5 sm:p-7 text-center space-y-4 bg-[#030A03]">
              <div className="font-pixel text-[10px] text-[#FFB000] tracking-widest">
                UNIVERSITY OF SURVIVAL · OFFICIAL DIPLOMA
              </div>
              <h1 className="font-pixel text-lg sm:text-xl text-[#33FF33]">
                CONGRATULATIONS, {state.playerName.toUpperCase()}!
              </h1>
              <p className="text-2xl text-[#FFB000]">
                Bachelor of Arts &amp; Sciences in {major.name}
              </p>
              <div className="font-pixel text-xs text-[#33FF33] py-2 border-y border-[#198019]">
                RANK: {rank.title} ({rank.honors})
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 tabular-nums text-left">
                <div className="border border-[#198019] p-2">
                  <div className="font-pixel text-[9px] text-[#FFB000]">FINAL GPA</div>
                  <div className="text-2xl font-bold">{state.gpa.toFixed(2)}</div>
                </div>
                <div className="border border-[#198019] p-2">
                  <div className="font-pixel text-[9px] text-[#FFB000]">FINAL BANK</div>
                  <div className="text-2xl font-bold">${state.cash}</div>
                </div>
                <div className="border border-[#198019] p-2">
                  <div className="font-pixel text-[9px] text-[#FFB000]">HEALTH / SANITY</div>
                  <div className="text-xl font-bold">
                    {state.health}% / {state.sanity}%
                  </div>
                </div>
                <div className="border border-[#198019] p-2">
                  <div className="font-pixel text-[9px] text-[#FFB000]">QUEST SCORE</div>
                  <div className="text-2xl font-bold text-[#FFB000]">{rank.score}</div>
                </div>
              </div>

              <p className="text-lg text-[#33FF33]">
                Graduated alongside study group: {state.dormmates.join(', ')}.
              </p>
            </div>
          </>
        ) : (
          /* Classic Oregon Trail Pixel Tombstone */
          <div className="text-center space-y-6">
            <h1 className="font-pixel text-base sm:text-lg text-[#FFB000]">
              GAME OVER — ACADEMIC JOURNEY ENDED
            </h1>

            <svg
              viewBox="0 0 320 170"
              className="w-full max-w-md mx-auto h-auto block"
              shapeRendering="crispEdges"
              role="img"
              aria-label={`Tombstone for ${state.playerName}`}
            >
              <rect width="320" height="170" fill="#000000" />
              {/* Tombstone silhouette */}
              <rect x="76" y="18" width="168" height="12" fill="#FFB000" />
              <rect x="64" y="30" width="192" height="106" fill="#FFB000" />
              <rect x="70" y="34" width="180" height="98" fill="#000000" />
              {/* Grass */}
              <rect x="30" y="136" width="260" height="6" fill="#33FF33" />
              <rect x="44" y="130" width="8" height="6" fill="#198019" />
              <rect x="268" y="130" width="8" height="6" fill="#198019" />
              {/* Engraving */}
              <text x="160" y="54" textAnchor="middle" fill="#FFB000" fontFamily="monospace" fontSize="13">
                HERE LIES
              </text>
              <text x="160" y="76" textAnchor="middle" fill="#33FF33" fontFamily="monospace" fontSize="16" fontWeight="bold">
                {state.playerName.toUpperCase()}
              </text>
              <text x="160" y="98" textAnchor="middle" fill="#FFB000" fontFamily="monospace" fontSize="11">
                {major.name.toUpperCase()}
              </text>
              <text x="160" y="118" textAnchor="middle" fill="#33FF33" fontFamily="monospace" fontSize="11">
                TERM: {semDef?.term.toUpperCase() || `SEM ${state.semester}`}
              </text>
            </svg>

            <div className="border-2 border-[#FFB000] p-4 text-xl text-[#FFB000] max-w-xl mx-auto">
              &ldquo;{state.tombstoneReason}&rdquo;
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-xl mx-auto tabular-nums text-left">
              <div className="border border-[#198019] p-2">
                <div className="font-pixel text-[9px] text-[#FFB000]">REACHED</div>
                <div className="text-lg">Sem {state.semester}/8</div>
              </div>
              <div className="border border-[#198019] p-2">
                <div className="font-pixel text-[9px] text-[#FFB000]">FINAL GPA</div>
                <div className="text-lg">{state.gpa.toFixed(2)}</div>
              </div>
              <div className="border border-[#198019] p-2">
                <div className="font-pixel text-[9px] text-[#FFB000]">BANK</div>
                <div className="text-lg">${state.cash}</div>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-center pt-2">
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="pixel-btn px-8 py-3 font-pixel text-xs sm:text-sm"
          >
            PLAY AGAIN
          </button>
        </div>
      </div>
    </main>
  );
};

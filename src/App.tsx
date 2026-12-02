import React, { useCallback, useEffect, useState } from 'react';
import { retroAudio } from './audio/retroAudio';
import { BookstoreScreen } from './components/BookstoreScreen';
import { CharacterSetup } from './components/CharacterSetup';
import { EndScreen } from './components/EndScreen';
import { HudDashboard } from './components/HudDashboard';
import { MiniGameModal } from './components/MiniGameModal';
import { PixelSceneViewport } from './components/PixelSceneViewport';
import { TitleScreen } from './components/TitleScreen';
import { SEMESTERS } from './game/data';
import {
  advanceAfterTrailEvent,
  applyMiniGameReward,
  buyBookstoreItem,
  createInitialRunState,
  resolveSemesterChoice,
  useSupplyItem,
} from './game/engine';
import {
  clearSavedRun,
  loadMutePreference,
  loadSavedRun,
  saveMutePreference,
  saveRun,
} from './game/storage';
import { GameState, MajorId, MiniGameResult, SupplyKey } from './game/types';

function checkAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [initialSaved] = useState(() => (checkAutostart() ? null : loadSavedRun()));

  const [gameState, setGameState] = useState<GameState>(() => {
    if (checkAutostart()) {
      return createInitialRunState('Alex', 'undecided', ['Sam', 'Jordan', 'Taylor'], true);
    }
    if (initialSaved) {
      return initialSaved.gameState;
    }
    return {
      ...createInitialRunState('Alex', 'undecided', ['Sam', 'Jordan', 'Taylor'], false),
      phase: 'title',
    };
  });

  const [muted, setMuted] = useState<boolean>(() => {
    const savedMuted = loadMutePreference();
    retroAudio.setMuted(savedMuted);
    return savedMuted;
  });
  const [statusMessage, setStatusMessage] = useState<string>(
    () =>
      initialSaved?.statusMessage ||
      'Welcome to campus! Choose your strategy for this semester.'
  );
  const [showMidGameStore, setShowMidGameStore] = useState(false);

  // Mirror game state to document.body.dataset.state & auto-save active progress
  useEffect(() => {
    const mapped =
      gameState.phase === 'title'
        ? 'title'
        : gameState.phase === 'gameover'
        ? 'gameover'
        : 'playing';
    document.body.dataset.state = mapped;
    saveRun(gameState, statusMessage);
  }, [gameState, statusMessage]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = retroAudio.toggleMute();
    setMuted(nextMuted);
    saveMutePreference(nextMuted);
  }, []);

  // Global [M] mute shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        handleToggleMute();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggleMute]);

  const handleStartFromTitle = useCallback(() => {
    retroAudio.playClick();
    setGameState((prev) => ({ ...prev, phase: 'setup' }));
  }, []);

  const handleCompleteSetup = (
    playerName: string,
    majorId: MajorId,
    dormmates: [string, string, string]
  ) => {
    retroAudio.playClick();
    setGameState(createInitialRunState(playerName, majorId, dormmates, false));
    setStatusMessage('Stock up at the Campus Bookstore before classes start!');
  };

  const handleBuyItem = (itemKey: SupplyKey, qty: number): string => {
    const res = buyBookstoreItem(gameState, itemKey, qty);
    if (res.bought) {
      retroAudio.playPurchase();
      setGameState(res.state);
    } else {
      retroAudio.playBadEvent();
    }
    return res.message;
  };

  const handleLeaveBookstore = () => {
    retroAudio.playSemesterPass();
    setShowMidGameStore(false);
    setGameState((prev) => ({ ...prev, phase: 'playing' }));
    setStatusMessage('Classes have begun! Pick your path for this semester.');
  };

  const handleUseSupply = (itemKey: SupplyKey) => {
    setGameState((prev) => {
      const res = useSupplyItem(prev, itemKey);
      if (res.used) {
        retroAudio.playPurchase();
      } else {
        retroAudio.playBadEvent();
      }
      setStatusMessage(res.message);
      if (res.state.phase === 'gameover') {
        retroAudio.playGameOverDirge();
      }
      return res.state;
    });
  };

  const handleChooseSemesterOption = useCallback((choiceIndex: number) => {
    setGameState((prev) => {
      if (prev.phase !== 'playing') return prev;
      const next = resolveSemesterChoice(prev, choiceIndex);
      if (next.phase === 'gameover') {
        retroAudio.playGameOverDirge();
      } else if (next.activeTrailEvent?.isBad) {
        retroAudio.playBadEvent();
      } else {
        retroAudio.playSemesterPass();
      }
      return next;
    });
  }, []);

  const handleContinueAfterEvent = useCallback(() => {
    setGameState((prev) => {
      if (prev.phase !== 'trail_event') return prev;
      const next = advanceAfterTrailEvent(prev);
      if (next.phase === 'gameover') {
        if (next.gameOverCause === 'graduated') {
          retroAudio.playVictoryFanfare();
        } else {
          retroAudio.playGameOverDirge();
        }
      } else {
        retroAudio.playClick();
        setStatusMessage(
          next.onProbation
            ? 'ALERT: You are on Academic Probation! Raise your GPA to 2.00+ this term!'
            : `Welcome to ${SEMESTERS[next.semester - 1]?.term}!`
        );
      }
      return next;
    });
  }, []);

  // Keyboard 1-3 quick selection in 'playing' phase
  useEffect(() => {
    if (gameState.phase !== 'playing' || showMidGameStore) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '1') handleChooseSemesterOption(0);
      if (e.key === '2') handleChooseSemesterOption(1);
      if (e.key === '3') handleChooseSemesterOption(2);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [gameState.phase, showMidGameStore, handleChooseSemesterOption]);

  const handleMiniGameComplete = (result: MiniGameResult) => {
    setGameState((prev) => {
      const next = applyMiniGameReward(prev, result);
      if (next.phase === 'gameover') {
        retroAudio.playGameOverDirge();
      }
      return next;
    });
    setStatusMessage(result.summary);
  };

  const handlePlayAgain = useCallback(() => {
    retroAudio.playClick();
    clearSavedRun();
    setShowMidGameStore(false);
    setStatusMessage('Welcome to campus! Choose your strategy for this semester.');
    setGameState({
      ...createInitialRunState('Alex', 'undecided', ['Sam', 'Jordan', 'Taylor'], false),
      phase: 'setup',
    });
  }, []);

  // --- PHASE ROUTING ---
  if (gameState.phase === 'title') {
    return (
      <TitleScreen
        onStart={handleStartFromTitle}
        muted={muted}
        onToggleMute={handleToggleMute}
      />
    );
  }

  if (gameState.phase === 'setup') {
    return (
      <CharacterSetup
        onComplete={handleCompleteSetup}
        onBack={() => setGameState((prev) => ({ ...prev, phase: 'title' }))}
      />
    );
  }

  if (gameState.phase === 'bookstore' || showMidGameStore) {
    return (
      <BookstoreScreen
        state={gameState}
        isMidGameRestock={showMidGameStore}
        onBuy={handleBuyItem}
        onContinue={handleLeaveBookstore}
      />
    );
  }

  if (gameState.phase === 'gameover') {
    return <EndScreen state={gameState} onPlayAgain={handlePlayAgain} />;
  }

  const semDef = SEMESTERS[gameState.semester - 1];
  const activeScene =
    gameState.phase === 'trail_event' && gameState.activeTrailEvent?.sceneOverride
      ? gameState.activeTrailEvent.sceneOverride
      : gameState.hasDormPlague
      ? 'sick'
      : semDef.scene;

  return (
    <main className="min-h-screen bg-black text-[#33FF33] p-3 flex flex-col items-center">
      <div className="w-full max-w-5xl space-y-3">
        {/* Top Pixel Scene Viewport */}
        <PixelSceneViewport
          scene={activeScene}
          semesterLabel={`TERM ${gameState.semester}/8 · ${semDef.term.toUpperCase()}`}
          caption={
            gameState.phase === 'trail_event' && gameState.activeTrailEvent
              ? gameState.activeTrailEvent.title
              : semDef.title.toUpperCase()
          }
        />

        {/* Persistent Retro HUD Dashboard */}
        <HudDashboard
          state={gameState}
          muted={muted}
          onToggleMute={handleToggleMute}
          onResetRun={handlePlayAgain}
        />

        {/* Main Terminal Body: Narrative + Actions + Trail Log */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-start">
          {/* Left 2 Cols: Primary Semester Decision or Trail Event */}
          <section className="lg:col-span-2 crt-frame p-4 space-y-3">
            {gameState.phase === 'playing' && (
              <>
                <div className="border-b border-[#198019] pb-2">
                  <h1 className="font-pixel text-xs sm:text-sm text-[#FFB000]">
                    SEMESTER {semDef.number}: {semDef.term.toUpperCase()} — {semDef.title.toUpperCase()}
                  </h1>
                </div>

                <p className="text-xl leading-snug text-[#33FF33]">
                  {semDef.description}
                </p>

                <div className="space-y-2.5 pt-1">
                  <div className="font-pixel text-[10px] text-[#FFB000]">
                    CHOOSE YOUR SEMESTER STRATEGY (PRESS 1-3 OR CLICK):
                  </div>
                  {semDef.choices.map((choice, idx) => (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handleChooseSemesterOption(idx)}
                      className="w-full text-left border-2 border-[#33FF33] p-2.5 sm:p-3 hover:bg-[#33FF33] hover:text-black transition-colors group cursor-pointer"
                    >
                      <div className="font-pixel text-xs mb-0.5">
                        [{idx + 1}] {choice.label}
                      </div>
                      <div className="text-lg text-[#FFB000] group-hover:text-black">
                        {choice.summary}
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}

            {gameState.phase === 'trail_event' && gameState.activeTrailEvent && (
              <div className="space-y-4">
                <div className="border-b border-[#FFB000] pb-2">
                  <h2 className="font-pixel text-xs sm:text-sm text-[#FFB000]">
                    SEMESTER REPORT &amp; CAMPUS EVENT
                  </h2>
                </div>

                {gameState.lastChoiceSummary && (
                  <div className="border border-[#198019] p-3 bg-[#020802] space-y-1">
                    <div className="font-pixel text-[10px] text-[#33FF33]">SEMESTER OUTCOME</div>
                    <p className="text-xl text-[#33FF33]">{gameState.lastChoiceSummary}</p>
                    {gameState.lastSemesterDeltaSummary.length > 0 && (
                      <p className="text-lg text-[#FFB000] tabular-nums">
                        {gameState.lastSemesterDeltaSummary.join(' · ')}
                      </p>
                    )}
                  </div>
                )}

                <div
                  className={`border-2 p-4 space-y-2 ${
                    gameState.activeTrailEvent.isBad
                      ? 'border-[#FFB000] bg-[#140D00]'
                      : 'border-[#33FF33] bg-[#021202]'
                  }`}
                >
                  <div className="font-pixel text-xs text-[#FFB000]">
                    ! {gameState.activeTrailEvent.title} !
                  </div>
                  <p className="text-xl text-[#33FF33]">
                    {gameState.activeTrailEvent.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="text-base text-[#FFB000]">
                    Upkeep reminder: 2 Ramen Packs consumed between semesters.
                  </span>
                  <button
                    type="button"
                    onClick={handleContinueAfterEvent}
                    className="pixel-btn px-6 py-3 font-pixel text-xs sm:text-sm"
                  >
                    {gameState.semester >= 8
                      ? 'WALK AT GRADUATION >'
                      : `ADVANCE TO SEMESTER ${gameState.semester + 1} >`}
                  </button>
                </div>
              </div>
            )}

            {/* Status / Feedback line */}
            <div className="border-t border-[#198019] pt-2 text-lg text-[#FFB000]">
              &gt; {statusMessage}
            </div>
          </section>

          {/* Right Col: Supply Actions, Mini-Game & Campus Log */}
          <aside className="space-y-4">
            {/* Campus Actions */}
            <div className="crt-frame p-4 space-y-3">
              <div className="font-pixel text-[10px] text-[#FFB000] border-b border-[#198019] pb-2">
                DORM ACTIONS &amp; SUPPLIES
              </div>

              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  disabled={gameState.supplies.ramen <= 0}
                  onClick={() => handleUseSupply('ramen')}
                  className="pixel-btn px-3 py-2 text-left text-lg flex justify-between items-center"
                >
                  <span>Eat Ramen (+14 HP)</span>
                  <span className="tabular-nums text-[#FFB000]">x{gameState.supplies.ramen}</span>
                </button>

                <button
                  type="button"
                  disabled={gameState.supplies.coldbrew <= 0}
                  onClick={() => handleUseSupply('coldbrew')}
                  className="pixel-btn px-3 py-2 text-left text-lg flex justify-between items-center"
                >
                  <span>Drink Cold Brew (+12 San)</span>
                  <span className="tabular-nums text-[#FFB000]">x{gameState.supplies.coldbrew}</span>
                </button>

                <button
                  type="button"
                  disabled={gameState.supplies.meds <= 0}
                  onClick={() => handleUseSupply('meds')}
                  className="pixel-btn px-3 py-2 text-left text-lg flex justify-between items-center"
                >
                  <span>Take Meds (+24 HP / Cure)</span>
                  <span className="tabular-nums text-[#FFB000]">x{gameState.supplies.meds}</span>
                </button>

                <button
                  type="button"
                  disabled={gameState.supplies.textbooks <= 0 || gameState.studiedThisSemester}
                  onClick={() => handleUseSupply('textbooks')}
                  className="pixel-btn px-3 py-2 text-left text-lg flex justify-between items-center"
                >
                  <span>Cram Textbook (+0.14 GPA)</span>
                  <span className="tabular-nums text-[#FFB000]">x{gameState.supplies.textbooks}</span>
                </button>
              </div>

              <div className="border-t border-[#198019] pt-2 grid grid-cols-1 gap-2">
                <button
                  type="button"
                  disabled={gameState.miniGamePlayedThisSemester || gameState.phase !== 'playing'}
                  onClick={() => {
                    retroAudio.playClick();
                    setGameState((prev) => ({ ...prev, phase: 'minigame' }));
                  }}
                  className="pixel-btn-amber px-3 py-2 font-pixel text-[10px] text-center"
                >
                  {gameState.miniGamePlayedThisSemester
                    ? 'MINI-GAME DONE THIS TERM'
                    : 'PLAY CAMPUS MINI-GAME ($/GPA)'}
                </button>

                <button
                  type="button"
                  disabled={gameState.phase !== 'playing'}
                  onClick={() => {
                    retroAudio.playClick();
                    setShowMidGameStore(true);
                  }}
                  className="pixel-btn px-3 py-2 font-pixel text-[10px] text-center"
                >
                  VISIT BOOKSTORE RESTOCK
                </button>
              </div>
            </div>

            {/* Recent Terminal Log */}
            <div className="crt-frame p-4 space-y-2">
              <div className="font-pixel text-[10px] text-[#FFB000] border-b border-[#198019] pb-1">
                CAMPUS LOG
              </div>
              <ul className="space-y-1.5 max-h-48 overflow-y-auto text-base pr-1">
                {gameState.log
                  .slice(-6)
                  .reverse()
                  .map((entry, i) => (
                    <li
                      key={i}
                      className={
                        entry.tone === 'bad'
                          ? 'text-[#FFB000]'
                          : 'text-[#33FF33]'
                      }
                    >
                      <span className="opacity-70">[S{entry.semester}]</span> {entry.message}
                    </li>
                  ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>

      {gameState.phase === 'minigame' && (
        <MiniGameModal
          onComplete={handleMiniGameComplete}
          onCancel={() => {
            retroAudio.playClick();
            setGameState((prev) => ({ ...prev, phase: 'playing' }));
          }}
        />
      )}
    </main>
  );
}

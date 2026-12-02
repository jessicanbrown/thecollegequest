import React, { useCallback, useEffect, useRef, useState } from 'react';
import { retroAudio } from '../audio/retroAudio';
import { MiniGameResult } from '../game/types';

interface MiniGameModalProps {
  onComplete: (result: MiniGameResult) => void;
  onCancel: () => void;
}

const CRAM_WORDS = [
  'ALGORITHM',
  'MIDTERM',
  'SYLLABUS',
  'CAFFEINE',
  'THESIS',
  'ORGANIC',
  'COMPILE',
  'LABREPORT',
  'TRANSCRIPT',
  'LECTURE',
];

interface Obstacle {
  x: number;
  w: number;
  h: number;
  kind: 'bike' | 'scooter';
}

interface Pickup {
  x: number;
  y: number;
  kind: 'cash' | 'coffee';
  collected: boolean;
}

export const MiniGameModal: React.FC<MiniGameModalProps> = ({ onComplete, onCancel }) => {
  const [mode, setMode] = useState<'bikes' | 'cram'>('bikes');

  // --- BIKE LANE RUNNER STATE ---
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [bikeRunning, setBikeRunning] = useState(false);
  const [bikeDone, setBikeDone] = useState(false);
  const [bikeHud, setBikeHud] = useState({ timeLeft: 16, cash: 0, hits: 0 });
  const simRef = useRef({
    playerY: 112,
    vy: 0,
    grounded: true,
    obstacles: [] as Obstacle[],
    pickups: [] as Pickup[],
    spawnTimer: 0.9,
    pickupTimer: 1.3,
    timeLeft: 16,
    cash: 0,
    hits: 0,
    flashTimer: 0,
    finished: false,
  });

  const triggerJump = useCallback(() => {
    const s = simRef.current;
    if (!bikeRunning || s.finished) return;
    if (s.grounded) {
      s.vy = -340;
      s.grounded = false;
      retroAudio.playJump();
    }
  }, [bikeRunning]);

  const startBikeGame = () => {
    simRef.current = {
      playerY: 112,
      vy: 0,
      grounded: true,
      obstacles: [],
      pickups: [],
      spawnTimer: 0.7,
      pickupTimer: 1.1,
      timeLeft: 16,
      cash: 0,
      hits: 0,
      flashTimer: 0,
      finished: false,
    };
    setBikeDone(false);
    setBikeHud({ timeLeft: 16, cash: 0, hits: 0 });
    setBikeRunning(true);
    retroAudio.playClick();
  };

  useEffect(() => {
    if (mode !== 'bikes' || !bikeRunning) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.key === ' ') {
        e.preventDefault();
        triggerJump();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, bikeRunning, triggerJump]);

  useEffect(() => {
    if (mode !== 'bikes' || !bikeRunning) return;
    let rafId = 0;
    let lastTs = performance.now();
    let hudSyncAccum = 0;

    const GROUND_Y = 136;
    const PLAYER_X = 60;
    const PLAYER_W = 18;
    const PLAYER_H = 24;

    const step = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      const s = simRef.current;

      if (!s.finished) {
        s.timeLeft = Math.max(0, s.timeLeft - dt);
        if (s.flashTimer > 0) s.flashTimer = Math.max(0, s.flashTimer - dt);

        // Physics
        s.vy += 980 * dt;
        s.playerY += s.vy * dt;
        if (s.playerY >= GROUND_Y - PLAYER_H) {
          s.playerY = GROUND_Y - PLAYER_H;
          s.vy = 0;
          s.grounded = true;
        }

        // Spawn obstacles
        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          const isScooter = Math.random() > 0.45;
          s.obstacles.push({
            x: 490,
            w: isScooter ? 18 : 26,
            h: isScooter ? 22 : 18,
            kind: isScooter ? 'scooter' : 'bike',
          });
          s.spawnTimer = 1.05 + Math.random() * 0.75;
        }

        // Spawn pickups
        s.pickupTimer -= dt;
        if (s.pickupTimer <= 0) {
          s.pickups.push({
            x: 490,
            y: 72 + Math.random() * 34,
            kind: Math.random() > 0.3 ? 'cash' : 'coffee',
            collected: false,
          });
          s.pickupTimer = 1.4 + Math.random() * 0.9;
        }

        const speed = 225;
        s.obstacles.forEach((ob) => {
          ob.x -= speed * dt;
          // AABB check
          const obY = GROUND_Y - ob.h;
          const hit =
            PLAYER_X + 3 < ob.x + ob.w - 3 &&
            PLAYER_X + PLAYER_W - 3 > ob.x + 3 &&
            s.playerY + 3 < obY + ob.h &&
            s.playerY + PLAYER_H > obY + 3;
          if (hit && s.flashTimer <= 0) {
            s.hits += 1;
            s.flashTimer = 0.75;
            retroAudio.playCrash();
            if (s.hits >= 3) {
              s.finished = true;
            }
          }
        });
        s.obstacles = s.obstacles.filter((o) => o.x + o.w > -10);

        s.pickups.forEach((p) => {
          p.x -= speed * dt;
          if (!p.collected) {
            const grab =
              PLAYER_X < p.x + 14 &&
              PLAYER_X + PLAYER_W > p.x &&
              s.playerY < p.y + 14 &&
              s.playerY + PLAYER_H > p.y;
            if (grab) {
              p.collected = true;
              s.cash += p.kind === 'cash' ? 15 : 10;
              retroAudio.playCollect();
            }
          }
        });
        s.pickups = s.pickups.filter((p) => !p.collected && p.x > -20);

        if (s.timeLeft <= 0) {
          s.finished = true;
          s.cash += 20; // survival bonus
          retroAudio.playSemesterPass();
        }
      }

      // Draw frame
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Ground & bike lane dashes
        ctx.fillStyle = '#33FF33';
        ctx.fillRect(0, GROUND_Y, canvas.width, 3);
        ctx.fillStyle = '#198019';
        for (let gx = 10; gx < canvas.width; gx += 44) {
          ctx.fillRect(gx, GROUND_Y + 8, 22, 2);
        }

        // Player sprite
        ctx.fillStyle = s.flashTimer > 0 && Math.floor(s.flashTimer * 16) % 2 === 0 ? '#FFB000' : '#33FF33';
        ctx.fillRect(PLAYER_X, Math.round(s.playerY), PLAYER_W, PLAYER_H);
        ctx.fillStyle = '#FFB000';
        ctx.fillRect(PLAYER_X - 4, Math.round(s.playerY) + 6, 4, 10); // backpack
        ctx.fillStyle = '#000000';
        ctx.fillRect(PLAYER_X + 10, Math.round(s.playerY) + 4, 4, 4); // eye

        // Obstacles (pixel bike / electric scooter silhouettes)
        s.obstacles.forEach((ob) => {
          const ox = Math.round(ob.x);
          const oy = GROUND_Y - ob.h;
          ctx.fillStyle = '#FFB000';
          if (ob.kind === 'scooter') {
            // Scooter stem, handlebar, and deck
            ctx.fillRect(ox + 2, oy, 3, ob.h - 5);
            ctx.fillRect(ox, oy, 7, 3);
            ctx.fillRect(ox + 2, GROUND_Y - 7, ob.w - 3, 3);
          } else {
            // Bike frame and handlebars
            ctx.fillRect(ox + 3, oy + 4, ob.w - 6, 3);
            ctx.fillRect(ox + 2, oy, 4, 6);
            ctx.fillRect(ox + 6, oy + 7, 4, 6);
            ctx.fillRect(ox + ob.w - 8, oy + 4, 3, 8);
          }
          // Wheels
          ctx.fillStyle = '#33FF33';
          ctx.fillRect(ox + 1, GROUND_Y - 5, 5, 5);
          ctx.fillRect(ox + ob.w - 6, GROUND_Y - 5, 5, 5);
        });

        // Pickups
        ctx.font = 'bold 14px monospace';
        s.pickups.forEach((p) => {
          ctx.fillStyle = p.kind === 'cash' ? '#33FF33' : '#FFB000';
          ctx.fillRect(Math.round(p.x), Math.round(p.y), 14, 14);
          ctx.fillStyle = '#000000';
          ctx.fillText(p.kind === 'cash' ? '$' : 'C', Math.round(p.x) + 3, Math.round(p.y) + 12);
        });
      }

      hudSyncAccum += dt;
      if (hudSyncAccum >= 0.1 || s.finished) {
        hudSyncAccum = 0;
        setBikeHud({
          timeLeft: Math.ceil(s.timeLeft),
          cash: s.cash,
          hits: s.hits,
        });
      }

      if (s.finished) {
        setBikeRunning(false);
        setBikeDone(true);
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [mode, bikeRunning]);

  const claimBikeReward = () => {
    const { cash, hits } = simRef.current;
    const survived = hits < 3;
    const healthLoss = hits * 4;
    onComplete({
      type: 'bikes',
      cashEarned: cash,
      gpaEarned: survived ? 0.04 : 0,
      sanityDelta: survived ? 6 : -4,
      healthDelta: -healthLoss,
      summary: `Bike Lane Dash: Earned $${cash}${survived ? ' +0.04 GPA bonus' : ' (clipped a scooter)'}.`,
    });
  };

  // --- CRAM TYPE-RUSH STATE ---
  const [cramActive, setCramActive] = useState(false);
  const [cramDone, setCramDone] = useState(false);
  const [cramTime, setCramTime] = useState(20);
  const [cramWordsSolved, setCramWordsSolved] = useState(0);
  const [currentWord, setCurrentWord] = useState(CRAM_WORDS[0]);
  const [typed, setTyped] = useState('');

  const startCram = () => {
    setCramActive(true);
    setCramDone(false);
    setCramTime(20);
    setCramWordsSolved(0);
    setCurrentWord(CRAM_WORDS[Math.floor(Math.random() * CRAM_WORDS.length)]);
    setTyped('');
    retroAudio.playClick();
  };

  useEffect(() => {
    if (mode !== 'cram' || !cramActive) return;
    const id = window.setInterval(() => {
      setCramTime((prev) => {
        if (prev <= 1) {
          setCramActive(false);
          setCramDone(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, cramActive]);

  const handleCramInput = (val: string) => {
    const upper = val.toUpperCase();
    setTyped(upper);
    if (upper.trim() === currentWord) {
      retroAudio.playCollect();
      const nextCount = cramWordsSolved + 1;
      setCramWordsSolved(nextCount);
      setTyped('');
      if (nextCount >= 6) {
        setCramActive(false);
        setCramDone(true);
        retroAudio.playSemesterPass();
      } else {
        const nextWord = CRAM_WORDS[(CRAM_WORDS.indexOf(currentWord) + 3) % CRAM_WORDS.length];
        setCurrentWord(nextWord);
      }
    }
  };

  const claimCramReward = () => {
    const gpaBonus = Math.round(cramWordsSolved * 0.04 * 100) / 100;
    onComplete({
      type: 'cram',
      cashEarned: cramWordsSolved >= 4 ? 15 : 0,
      gpaEarned: gpaBonus,
      sanityDelta: cramWordsSolved >= 3 ? 4 : -4,
      healthDelta: 0,
      summary: `Cram Type-Rush: Solved ${cramWordsSolved} terms (+${gpaBonus.toFixed(2)} GPA).`,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Campus Mini-Game"
      className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl crt-frame p-5 space-y-4 bg-black">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#198019] pb-3">
          <h2 className="font-pixel text-xs sm:text-sm text-[#FFB000]">
            CAMPUS MINI-GAME ARCADE
          </h2>
          <button
            type="button"
            onClick={onCancel}
            className="pixel-btn-amber px-3 py-1 font-pixel text-[10px]"
          >
            EXIT
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex gap-2">
          <button
            type="button"
            disabled={bikeRunning || cramActive}
            onClick={() => setMode('bikes')}
            className={`px-3 py-2 font-pixel text-[10px] border-2 ${
              mode === 'bikes'
                ? 'border-[#FFB000] text-[#FFB000] bg-[#141000]'
                : 'border-[#198019] text-[#33FF33]'
            }`}
          >
            1. BIKE LANE DODGE ($)
          </button>
          <button
            type="button"
            disabled={bikeRunning || cramActive}
            onClick={() => setMode('cram')}
            className={`px-3 py-2 font-pixel text-[10px] border-2 ${
              mode === 'cram'
                ? 'border-[#FFB000] text-[#FFB000] bg-[#141000]'
                : 'border-[#198019] text-[#33FF33]'
            }`}
          >
            2. CRAM TYPE-RUSH (GPA)
          </button>
        </div>

        {mode === 'bikes' ? (
          <div className="space-y-3">
            <div className="flex justify-between text-lg tabular-nums border border-[#198019] px-3 py-1.5">
              <span>TIME: {bikeHud.timeLeft}s</span>
              <span className="text-[#FFB000]">CASH GRABBED: ${bikeHud.cash}</span>
              <span>HITS: {bikeHud.hits}/3</span>
            </div>

            <div className="border-2 border-[#33FF33] bg-black">
              <canvas
                ref={canvasRef}
                width={480}
                height={160}
                data-testid="minigame-canvas"
                onClick={triggerJump}
                className="w-full h-auto block cursor-pointer"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-base text-[#FFB000]">
                SPACE / UP ARROW / CLICK CANVAS to Jump over bikes &amp; grab $!
              </span>

              {!bikeRunning && !bikeDone && (
                <button
                  type="button"
                  onClick={startBikeGame}
                  className="pixel-btn px-5 py-2.5 font-pixel text-xs"
                >
                  START RUN
                </button>
              )}

              {bikeRunning && (
                <button
                  type="button"
                  onClick={triggerJump}
                  className="pixel-btn-amber px-5 py-2.5 font-pixel text-xs"
                >
                  JUMP [SPACE]
                </button>
              )}

              {bikeDone && (
                <button
                  type="button"
                  onClick={claimBikeReward}
                  className="pixel-btn px-5 py-2.5 font-pixel text-xs"
                >
                  COLLECT ${bikeHud.cash} &amp; RETURN
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between text-lg tabular-nums border border-[#198019] px-3 py-1.5">
              <span>TIME LEFT: {cramTime}s</span>
              <span className="text-[#FFB000]">SOLVED: {cramWordsSolved} / 6</span>
            </div>

            <div className="border-2 border-[#33FF33] p-6 text-center space-y-4 bg-[#020802]">
              {!cramActive && !cramDone && (
                <div className="space-y-3">
                  <p className="text-xl">
                    Type up to 6 chalkboard terms in 20 seconds to earn +0.04 GPA per term!
                  </p>
                  <button
                    type="button"
                    onClick={startCram}
                    className="pixel-btn px-5 py-2.5 font-pixel text-xs"
                  >
                    START CRAMMING
                  </button>
                </div>
              )}

              {cramActive && (
                <div className="space-y-3">
                  <div className="font-pixel text-lg sm:text-2xl text-[#FFB000] tracking-widest">
                    {currentWord}
                  </div>
                  <input
                    type="text"
                    autoFocus
                    value={typed}
                    onChange={(e) => handleCramInput(e.target.value)}
                    aria-label="Type the highlighted word"
                    placeholder="TYPE WORD HERE..."
                    className="w-full max-w-sm mx-auto block bg-black border-2 border-[#33FF33] px-3 py-2 text-center text-2xl uppercase text-[#33FF33]"
                  />
                </div>
              )}

              {cramDone && (
                <div className="space-y-3">
                  <p className="font-pixel text-sm text-[#FFB000]">
                    SESSION COMPLETE: {cramWordsSolved} TERMS MASTERED!
                  </p>
                  <button
                    type="button"
                    onClick={claimCramReward}
                    className="pixel-btn px-5 py-2.5 font-pixel text-xs"
                  >
                    APPLY +{(cramWordsSolved * 0.04).toFixed(2)} GPA &amp; RETURN
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

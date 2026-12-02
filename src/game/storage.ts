import { MAJORS } from './data';
import { GameState, MajorId } from './types';

export const SAVE_STORAGE_KEY = 'college_quest_save_v1';
export const MUTE_STORAGE_KEY = 'college_quest_muted_v1';

export interface SavedRunPayload {
  version: 1;
  gameState: GameState;
  statusMessage: string;
  savedAt: number;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const SAVEABLE_PHASES = new Set<GameState['phase']>([
  'bookstore',
  'playing',
  'trail_event',
  'minigame',
  'gameover',
]);

function isValidMajorId(val: unknown): val is MajorId {
  return typeof val === 'string' && val in MAJORS;
}

export function serializeGameState(
  state: GameState,
  statusMessage: string,
  now = Date.now()
): string {
  // Never persist transient 'minigame' modal directly; fall back to 'playing'
  const safeState: GameState =
    state.phase === 'minigame' ? { ...state, phase: 'playing' } : state;

  const payload: SavedRunPayload = {
    version: 1,
    gameState: safeState,
    statusMessage,
    savedAt: now,
  };
  return JSON.stringify(payload);
}

export function deserializeGameState(
  raw: string | null
): { gameState: GameState; statusMessage: string } | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SavedRunPayload>;
    if (!parsed || parsed.version !== 1 || !parsed.gameState) return null;
    const gs = parsed.gameState;

    if (
      !SAVEABLE_PHASES.has(gs.phase) ||
      typeof gs.playerName !== 'string' ||
      !isValidMajorId(gs.majorId) ||
      !Array.isArray(gs.dormmates) ||
      gs.dormmates.length !== 3 ||
      typeof gs.semester !== 'number' ||
      gs.semester < 1 ||
      gs.semester > 8 ||
      typeof gs.gpa !== 'number' ||
      typeof gs.cash !== 'number' ||
      typeof gs.health !== 'number' ||
      typeof gs.sanity !== 'number' ||
      !gs.supplies ||
      typeof gs.supplies.ramen !== 'number' ||
      typeof gs.supplies.coldbrew !== 'number' ||
      typeof gs.supplies.textbooks !== 'number' ||
      typeof gs.supplies.meds !== 'number'
    ) {
      return null;
    }

    const restoredPhase = gs.phase === 'minigame' ? 'playing' : gs.phase;

    return {
      gameState: {
        ...gs,
        phase: restoredPhase,
        log: Array.isArray(gs.log) ? gs.log : [],
        lastSemesterDeltaSummary: Array.isArray(gs.lastSemesterDeltaSummary)
          ? gs.lastSemesterDeltaSummary
          : [],
      },
      statusMessage:
        typeof parsed.statusMessage === 'string'
          ? parsed.statusMessage
          : 'Welcome back to campus! Your saved quest was restored.',
    };
  } catch {
    return null;
  }
}

function getBrowserStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Ignore storage access errors in restricted iframes
  }
  return null;
}

export function saveRun(
  state: GameState,
  statusMessage: string,
  storage: StorageLike | null = getBrowserStorage()
): void {
  if (!storage) return;
  try {
    if (!SAVEABLE_PHASES.has(state.phase)) {
      return;
    }
    storage.setItem(SAVE_STORAGE_KEY, serializeGameState(state, statusMessage));
  } catch {
    // Ignore quota/security errors
  }
}

export function loadSavedRun(
  storage: StorageLike | null = getBrowserStorage()
): { gameState: GameState; statusMessage: string } | null {
  if (!storage) return null;
  try {
    return deserializeGameState(storage.getItem(SAVE_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function clearSavedRun(
  storage: StorageLike | null = getBrowserStorage()
): void {
  if (!storage) return;
  try {
    storage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // Ignore errors
  }
}

export function saveMutePreference(
  muted: boolean,
  storage: StorageLike | null = getBrowserStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(MUTE_STORAGE_KEY, muted ? '1' : '0');
  } catch {
    // Ignore errors
  }
}

export function loadMutePreference(
  storage: StorageLike | null = getBrowserStorage()
): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(MUTE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

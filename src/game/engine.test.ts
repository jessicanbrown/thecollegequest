import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceAfterTrailEvent,
  applyMiniGameReward,
  buyBookstoreItem,
  calculateSurvivalRank,
  createInitialRunState,
  resolveSemesterChoice,
  useSupplyItem,
} from './engine';
import {
  clearSavedRun,
  loadSavedRun,
  saveRun,
  StorageLike,
} from './storage';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

test('bookstore purchases deduct cash and reject unaffordable buys', () => {
  const initial = createInitialRunState('Ada', 'art', ['Sam', 'Jo', 'Kai']);
  assert.equal(initial.cash, 220);

  const buyRamen = buyBookstoreItem(initial, 'ramen', 10);
  assert.equal(buyRamen.bought, true);
  assert.equal(buyRamen.state.cash, 190);
  assert.equal(buyRamen.state.supplies.ramen, 10);

  const tooExpensive = buyBookstoreItem(buyRamen.state, 'textbooks', 10);
  assert.equal(tooExpensive.bought, false);
  assert.equal(tooExpensive.state.cash, 190);
});

test('supply usage restores stats and cures dorm plague', () => {
  const state = {
    ...createInitialRunState('Ada', 'undecided', ['Sam', 'Jo', 'Kai']),
    phase: 'playing' as const,
    health: 50,
    sanity: 60,
    hasDormPlague: true,
    supplies: { ramen: 2, coldbrew: 1, textbooks: 1, meds: 1 },
  };

  const afterMeds = useSupplyItem(state, 'meds');
  assert.equal(afterMeds.used, true);
  assert.equal(afterMeds.state.hasDormPlague, false);
  assert.equal(afterMeds.state.health, 74);
  assert.equal(afterMeds.state.supplies.meds, 0);

  const afterCoffee = useSupplyItem(afterMeds.state, 'coldbrew');
  assert.equal(afterCoffee.used, true);
  assert.equal(afterCoffee.state.sanity, 72);
  assert.equal(afterCoffee.state.caffeineBoost, 0.1);
});

test('two consecutive semesters below 2.0 GPA trigger expulsion', () => {
  let state = {
    ...createInitialRunState('Ben', 'premed', ['A', 'B', 'C'], true),
    gpa: 1.85,
  };

  // Resolve sem 1 with deterministic peaceful event (index 4: winter coat cash)
  state = resolveSemesterChoice(state, 0, () => 0.45);
  assert.equal(state.phase, 'trail_event');
  state = advanceAfterTrailEvent(state);
  assert.equal(state.onProbation, true);
  assert.equal(state.probationSemesters, 1);
  assert.equal(state.phase, 'playing');

  // Second semester still < 2.0
  state = resolveSemesterChoice(state, 0, () => 0.45);
  state = advanceAfterTrailEvent(state);
  assert.equal(state.phase, 'gameover');
  assert.equal(state.gameOverCause, 'expelled');
  assert.match(state.tombstoneReason, /Expelled/i);
});

test('zero health triggers tombstone game over', () => {
  let state = {
    ...createInitialRunState('Lee', 'cs', ['A', 'B', 'C'], true),
    health: 10,
  };

  // Sem 1 solo grind (-10 health) -> health hits 0
  state = resolveSemesterChoice(state, 2, () => 0.45);
  assert.equal(state.phase, 'gameover');
  assert.equal(state.gameOverCause, 'health');
  assert.match(state.tombstoneReason, /Sleep Deprivation/i);
});

test('surviving all 8 semesters yields graduation victory and rank', () => {
  let state = createInitialRunState('Grace', 'undecided', ['A', 'B', 'C'], true);
  state.supplies.ramen = 20;
  state.cash = 600;

  for (let sem = 1; sem <= 8; sem++) {
    assert.equal(state.semester, sem);
    // Keep health/sanity healthy across the 8-semester simulation
    state = { ...state, health: 90, sanity: 90 };
    // Choose balanced/positive option
    const choiceIdx = sem === 1 ? 1 : sem === 4 ? 2 : sem === 8 ? 2 : 1;
    state = resolveSemesterChoice(state, choiceIdx, () => 0.45); // winter coat (+$35, +6 sanity)
    assert.equal(state.phase, 'trail_event');
    state = advanceAfterTrailEvent(state);
  }

  assert.equal(state.phase, 'gameover');
  assert.equal(state.gameOverCause, 'graduated');
  const rank = calculateSurvivalRank(state);
  assert.ok(rank.score > 2000);
});

test('mini-game reward updates cash, gpa, and locks repeat in same semester', () => {
  const state = createInitialRunState('Max', 'cs', ['A', 'B', 'C'], true);
  const next = applyMiniGameReward(state, {
    type: 'bikes',
    cashEarned: 45,
    gpaEarned: 0.05,
    sanityDelta: 4,
    healthDelta: 0,
    summary: 'Dodged 12 scooters and grabbed $45.',
  });
  assert.equal(next.cash, state.cash + 45);
  assert.equal(next.gpa, 3.3);
  assert.equal(next.miniGamePlayedThisSemester, true);
});

test('storage saves, restores, handles minigame safely, and clears runs', () => {
  const storage = createMemoryStorage();
  const state = {
    ...createInitialRunState('Zoe', 'cs', ['Kim', 'Leo', 'Mia'], true),
    semester: 4,
    cash: 275,
    phase: 'minigame' as const,
  };

  saveRun(state, 'Spring Break week!', storage);
  const restored = loadSavedRun(storage);
  assert.ok(restored);
  assert.equal(restored.gameState.playerName, 'Zoe');
  assert.equal(restored.gameState.semester, 4);
  assert.equal(restored.gameState.cash, 275);
  // Transient minigame phase safely restores to playing
  assert.equal(restored.gameState.phase, 'playing');
  assert.equal(restored.statusMessage, 'Spring Break week!');

  // Corrupted JSON returns null safely
  storage.setItem('college_quest_save_v1', '{bad json');
  assert.equal(loadSavedRun(storage), null);

  // Clearing removes save
  saveRun(state, 'Saved', storage);
  clearSavedRun(storage);
  assert.equal(loadSavedRun(storage), null);
});

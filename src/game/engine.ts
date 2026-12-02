import { BOOKSTORE_ITEMS, MAJORS, SEMESTERS, TRAIL_EVENTS } from './data';
import {
  GameOverCause,
  GameState,
  MajorId,
  MiniGameResult,
  SupplyKey,
  TrailEvent,
} from './types';

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function roundGpa(gpa: number): number {
  return Math.round(clamp(gpa, 0, 4.0) * 100) / 100;
}

export function createInitialRunState(
  playerName: string,
  majorId: MajorId,
  dormmates: [string, string, string],
  startInPlaying = false
): GameState {
  const major = MAJORS[majorId];
  const cleanName = playerName.trim() || 'Alex';
  const cleanMates: [string, string, string] = [
    dormmates[0].trim() || 'Sam',
    dormmates[1].trim() || 'Jordan',
    dormmates[2].trim() || 'Taylor',
  ];

  return {
    phase: startInPlaying ? 'playing' : 'bookstore',
    playerName: cleanName,
    majorId,
    dormmates: cleanMates,
    semester: 1,
    gpa: major.startingGpa,
    cash: major.startingCash,
    health: major.startingHealth,
    sanity: major.startingSanity,
    supplies: {
      ramen: startInPlaying ? 6 : 0,
      coldbrew: startInPlaying ? 2 : 0,
      textbooks: startInPlaying ? 1 : 0,
      meds: startInPlaying ? 1 : 0,
    },
    probationSemesters: 0,
    onProbation: false,
    hasDormPlague: false,
    caffeineBoost: 0,
    studiedThisSemester: false,
    miniGamePlayedThisSemester: false,
    activeTrailEvent: null,
    lastChoiceSummary: null,
    lastSemesterDeltaSummary: [],
    gameOverCause: null,
    tombstoneReason: '',
    log: [
      {
        semester: 1,
        message: `${cleanName} enrolled in ${major.name} with ${cleanMates.join(', ')}.`,
        tone: 'info',
      },
    ],
  };
}

export function buyBookstoreItem(
  state: GameState,
  itemKey: SupplyKey,
  qty = 1
): { state: GameState; bought: boolean; message: string } {
  const item = BOOKSTORE_ITEMS.find((i) => i.key === itemKey);
  if (!item || qty <= 0) {
    return { state, bought: false, message: 'Invalid item quantity.' };
  }
  const cost = item.price * qty;
  if (state.cash < cost) {
    return {
      state,
      bought: false,
      message: `Not enough cash for ${qty}x ${item.name} ($${cost}).`,
    };
  }
  return {
    state: {
      ...state,
      cash: state.cash - cost,
      supplies: {
        ...state.supplies,
        [itemKey]: state.supplies[itemKey] + qty,
      },
    },
    bought: true,
    message: `Purchased ${qty}x ${item.name} (-$${cost}).`,
  };
}

export function useSupplyItem(
  state: GameState,
  itemKey: SupplyKey
): { state: GameState; used: boolean; message: string } {
  if (state.supplies[itemKey] <= 0) {
    return { state, used: false, message: `Out of ${itemKey}!` };
  }

  if (itemKey === 'ramen') {
    const nextHealth = clamp(state.health + 14, 0, 100);
    const nextSanity = clamp(state.sanity + 6, 0, 100);
    return {
      state: {
        ...state,
        health: nextHealth,
        sanity: nextSanity,
        supplies: { ...state.supplies, ramen: state.supplies.ramen - 1 },
        log: [
          ...state.log,
          { semester: state.semester, message: 'Ate a warm Ramen Pack (+14 Health, +6 Sanity).', tone: 'good' },
        ],
      },
      used: true,
      message: 'Slurped hot Ramen (+14 Health, +6 Sanity).',
    };
  }

  if (itemKey === 'coldbrew') {
    const nextSanity = clamp(state.sanity + 12, 0, 100);
    return {
      state: {
        ...state,
        sanity: nextSanity,
        caffeineBoost: Math.min(0.25, state.caffeineBoost + 0.1),
        supplies: { ...state.supplies, coldbrew: state.supplies.coldbrew - 1 },
        log: [
          ...state.log,
          { semester: state.semester, message: 'Drank Cold Brew (+12 Sanity, +0.10 exam focus).', tone: 'good' },
        ],
      },
      used: true,
      message: 'Chugged Cold Brew (+12 Sanity, +0.10 GPA boost this term).',
    };
  }

  if (itemKey === 'meds') {
    const cured = state.hasDormPlague;
    const nextHealth = clamp(state.health + 24, 0, 100);
    return {
      state: {
        ...state,
        health: nextHealth,
        hasDormPlague: false,
        supplies: { ...state.supplies, meds: state.supplies.meds - 1 },
        log: [
          ...state.log,
          {
            semester: state.semester,
            message: cured
              ? 'Took Ibuprofen/Emergen-C: Cured Dorm Plague (+24 Health)!'
              : 'Took Ibuprofen/Emergen-C (+24 Health).',
            tone: 'good',
          },
        ],
      },
      used: true,
      message: cured
        ? 'Dorm Plague cured! (+24 Health).'
        : 'Took Ibuprofen/Emergen-C (+24 Health).',
    };
  }

  // textbooks
  if (state.studiedThisSemester) {
    return {
      state,
      used: false,
      message: 'Already crammed a textbook this semester.',
    };
  }
  const nextGpa = roundGpa(state.gpa + 0.14);
  const nextSanity = clamp(state.sanity - 8, 0, 100);
  const nextState: GameState = {
    ...state,
    gpa: nextGpa,
    sanity: nextSanity,
    studiedThisSemester: true,
    supplies: { ...state.supplies, textbooks: state.supplies.textbooks - 1 },
    log: [
      ...state.log,
      { semester: state.semester, message: 'Annotated Textbook (+0.14 GPA, -8 Sanity).', tone: 'info' },
    ],
  };
  return {
    state: evaluateImmediateLoss(nextState, 'Studying till dawn drained your remaining sanity.'),
    used: true,
    message: 'Crammed Textbook (+0.14 GPA, -8 Sanity).',
  };
}

export function formatTrailEventText(event: TrailEvent, dormmates: [string, string, string]): TrailEvent {
  return {
    ...event,
    description: event.description
      .replace(/\{mate0\}/g, dormmates[0])
      .replace(/\{mate1\}/g, dormmates[1])
      .replace(/\{mate2\}/g, dormmates[2]),
  };
}

export function pickRandomTrailEvent(
  dormmates: [string, string, string],
  rng: () => number = Math.random
): TrailEvent {
  const index = Math.floor(rng() * TRAIL_EVENTS.length) % TRAIL_EVENTS.length;
  return formatTrailEventText(TRAIL_EVENTS[index], dormmates);
}

export function evaluateImmediateLoss(state: GameState, contextHint?: string): GameState {
  const semDef = SEMESTERS[state.semester - 1];
  const termName = semDef ? semDef.term : `Semester ${state.semester}`;

  let cause: GameOverCause | null = null;
  let reason = '';

  if (state.health <= 0) {
    cause = 'health';
    reason = state.hasDormPlague
      ? `Died of untreated Dorm Plague (Norovirus) in ${termName}`
      : `Died of Sleep Deprivation & Exhaustion in ${termName}`;
  } else if (state.sanity <= 0) {
    cause = 'sanity';
    reason = `Succumbed to Terminal Burnout & Finals Madness in ${termName}`;
  } else if (state.cash <= -300) {
    cause = 'bankrupt';
    reason = `Bankrupt & Evicted ($${state.cash} debt) in ${termName}`;
  } else if (state.probationSemesters >= 2) {
    cause = 'expelled';
    reason = `Expelled after two semesters below 2.00 GPA in ${termName}`;
  }

  if (!cause) return state;

  return {
    ...state,
    phase: 'gameover',
    gameOverCause: cause,
    tombstoneReason: contextHint && cause !== 'expelled' && cause !== 'bankrupt' ? `${reason}. ${contextHint}` : reason,
  };
}

export function resolveSemesterChoice(
  state: GameState,
  choiceIndex: number,
  rng: () => number = Math.random
): GameState {
  const semDef = SEMESTERS[state.semester - 1];
  if (!semDef) return state;
  const choice = semDef.choices[choiceIndex];
  if (!choice) return state;

  const major = MAJORS[state.majorId];
  const delta = choice.delta;

  // Textbook defense passively reduces negative GPA impacts (up to 40% reduction)
  const defenseFactor = clamp(1 - Math.min(state.supplies.textbooks, 4) * 0.1, 0.6, 1);

  let gpaChange = delta.gpa ?? 0;
  if (gpaChange < 0) {
    gpaChange = gpaChange * major.difficultyMultiplier * defenseFactor;
  } else if (gpaChange > 0) {
    // Harder majors require slightly more effort to push GPA upward, balanced by caffeineBoost
    gpaChange = gpaChange / Math.sqrt(major.difficultyMultiplier);
  }
  gpaChange += state.caffeineBoost;

  const cashChange = delta.cash ?? 0;
  const healthChange = delta.health ?? 0;
  const sanityChange = delta.sanity ?? 0;

  // Pick a random Oregon Trail event between semesters (or during semester walk)
  const rawEvent = pickRandomTrailEvent(state.dormmates, rng);
  let eventGpa = rawEvent.delta.gpa ?? 0;
  if (eventGpa < 0 && state.supplies.textbooks > 0) {
    // Textbook protects against surprise quizzes / academic disasters
    eventGpa = eventGpa * 0.65;
  }

  const nextCash = state.cash + cashChange + (rawEvent.delta.cash ?? 0);
  const nextHealth = clamp(state.health + healthChange + (rawEvent.delta.health ?? 0), 0, 100);
  const nextSanity = clamp(state.sanity + sanityChange + (rawEvent.delta.sanity ?? 0), 0, 100);
  const nextGpa = roundGpa(state.gpa + gpaChange + eventGpa);

  const nextRamen = Math.max(0, state.supplies.ramen + (rawEvent.delta.ramen ?? 0));
  const nextPlague = Boolean(state.hasDormPlague || rawEvent.delta.contractPlague);

  const summaryParts: string[] = [];
  if (cashChange !== 0) summaryParts.push(`Cash ${cashChange >= 0 ? '+' : '-'}$${Math.abs(cashChange)}`);
  if (Math.round(gpaChange * 100) !== 0) {
    summaryParts.push(`GPA ${gpaChange >= 0 ? '+' : ''}${gpaChange.toFixed(2)}`);
  }
  if (healthChange !== 0) summaryParts.push(`Health ${healthChange >= 0 ? '+' : ''}${healthChange}%`);
  if (sanityChange !== 0) summaryParts.push(`Sanity ${sanityChange >= 0 ? '+' : ''}${sanityChange}%`);

  const updated: GameState = {
    ...state,
    phase: 'trail_event',
    cash: nextCash,
    health: nextHealth,
    sanity: nextSanity,
    gpa: nextGpa,
    caffeineBoost: 0,
    hasDormPlague: nextPlague,
    supplies: {
      ...state.supplies,
      ramen: nextRamen,
    },
    activeTrailEvent: rawEvent,
    lastChoiceSummary: choice.outcomeText,
    lastSemesterDeltaSummary: summaryParts,
    log: [
      ...state.log,
      {
        semester: state.semester,
        message: `${semDef.term}: ${choice.label} (${summaryParts.join(', ')}).`,
        tone: gpaChange < 0 ? 'warn' : 'good',
      },
      {
        semester: state.semester,
        message: `Event: ${rawEvent.title} — ${rawEvent.description}`,
        tone: rawEvent.isBad ? 'bad' : 'good',
      },
    ],
  };

  // Check immediate health/sanity/bankruptcy loss (expulsion checks at end-of-semester boundary)
  return evaluateImmediateLoss(updated);
}

export function advanceAfterTrailEvent(state: GameState): GameState {
  if (state.phase === 'gameover') return state;

  // End-of-semester upkeep: consume 2 Ramen packs, or pay $20 takeout, or lose 12 Health if broke
  let nextCash = state.cash;
  let nextHealth = state.health;
  let nextSanity = state.sanity;
  let nextRamen = state.supplies.ramen;
  const upkeepLogs: string[] = [];

  if (nextRamen >= 2) {
    nextRamen -= 2;
    upkeepLogs.push('Consumed 2 Ramen Packs for meals.');
  } else if (nextRamen === 1) {
    nextRamen = 0;
    if (nextCash >= 12) {
      nextCash -= 12;
      upkeepLogs.push('Ate last Ramen + $12 campus takeout.');
    } else {
      nextHealth = clamp(nextHealth - 8, 0, 100);
      upkeepLogs.push('Low on food: -8 Health.');
    }
  } else {
    if (nextCash >= 24) {
      nextCash -= 24;
      upkeepLogs.push('Out of Ramen: spent $24 on dining hall meals.');
    } else {
      nextHealth = clamp(nextHealth - 15, 0, 100);
      nextSanity = clamp(nextSanity - 6, 0, 100);
      upkeepLogs.push('Starving & out of Ramen: -15 Health, -6 Sanity.');
    }
  }

  // Dorm plague tick if uncured
  if (state.hasDormPlague) {
    nextHealth = clamp(nextHealth - 12, 0, 100);
    upkeepLogs.push('Uncured Dorm Plague worsened: -12 Health.');
  }

  // Check Academic Probation at end of semester
  let nextProbationCount = state.probationSemesters;
  let nextOnProbation = false;
  if (state.gpa < 2.0) {
    nextProbationCount += 1;
    nextOnProbation = true;
    upkeepLogs.push(
      nextProbationCount >= 2
        ? 'GPA remained below 2.00 for a second semester: EXPELLED!'
        : 'WARNING: GPA dropped below 2.00 — Academic Probation!'
    );
  } else {
    if (state.onProbation) {
      upkeepLogs.push('Cleared Academic Probation! GPA is >= 2.00.');
    }
    nextProbationCount = 0;
    nextOnProbation = false;
  }

  const intermediate: GameState = {
    ...state,
    cash: nextCash,
    health: nextHealth,
    sanity: nextSanity,
    supplies: { ...state.supplies, ramen: nextRamen },
    probationSemesters: nextProbationCount,
    onProbation: nextOnProbation,
    activeTrailEvent: null,
    lastChoiceSummary: null,
    lastSemesterDeltaSummary: [],
    studiedThisSemester: false,
    miniGamePlayedThisSemester: false,
    log: [
      ...state.log,
      ...upkeepLogs.map((msg) => ({
        semester: state.semester,
        message: msg,
        tone: (msg.includes('WARNING') || msg.includes('EXPELLED') || msg.includes('Starving') || msg.includes('Plague')
          ? 'bad'
          : 'info') as 'bad' | 'info',
      })),
    ],
  };

  const afterLossCheck = evaluateImmediateLoss(intermediate);
  if (afterLossCheck.phase === 'gameover') {
    return afterLossCheck;
  }

  // Check graduation after completing Semester 8!
  if (state.semester >= 8) {
    return {
      ...afterLossCheck,
      phase: 'gameover',
      gameOverCause: 'graduated',
      tombstoneReason: '',
      log: [
        ...afterLossCheck.log,
        {
          semester: 8,
          message: `GRADUATED! Final GPA: ${afterLossCheck.gpa.toFixed(2)}, Cash: $${afterLossCheck.cash}.`,
          tone: 'good',
        },
      ],
    };
  }

  return {
    ...afterLossCheck,
    phase: 'playing',
    semester: state.semester + 1,
  };
}

export function applyMiniGameReward(state: GameState, result: MiniGameResult): GameState {
  const nextCash = state.cash + result.cashEarned;
  const nextGpa = roundGpa(state.gpa + result.gpaEarned);
  const nextSanity = clamp(state.sanity + result.sanityDelta, 0, 100);
  const nextHealth = clamp(state.health + result.healthDelta, 0, 100);

  const nextState: GameState = {
    ...state,
    phase: 'playing',
    cash: nextCash,
    gpa: nextGpa,
    sanity: nextSanity,
    health: nextHealth,
    miniGamePlayedThisSemester: true,
    log: [
      ...state.log,
      {
        semester: state.semester,
        message: `Mini-Game: ${result.summary}`,
        tone: result.cashEarned > 0 || result.gpaEarned > 0 ? 'good' : 'info',
      },
    ],
  };

  return evaluateImmediateLoss(nextState);
}

export function calculateSurvivalRank(state: GameState): {
  title: string;
  honors: string;
  score: number;
} {
  const gpaScore = Math.round(state.gpa * 1000);
  const cashScore = Math.max(0, state.cash) * 2;
  const vitalityScore = (state.health + state.sanity) * 10;
  const difficultyBonus = Math.round(MAJORS[state.majorId].difficultyMultiplier * 500);
  const score = gpaScore + cashScore + vitalityScore + difficultyBonus;

  if (state.gpa >= 3.85 && state.cash >= 200) {
    return { title: 'VALEDICTORIAN TRAILBLAZER', honors: 'Summa Cum Laude', score };
  }
  if (state.gpa >= 3.5) {
    return { title: "DEAN'S LIST SURVIVOR", honors: 'Magna Cum Laude', score };
  }
  if (state.gpa >= 3.0) {
    return { title: 'HONORS GRADUATE', honors: 'Cum Laude', score };
  }
  if (state.gpa >= 2.2) {
    return { title: "C'S GET DEGREES CHAMPION", honors: 'Bachelor of Survival', score };
  }
  return { title: 'BARELY WALKED THE STAGE', honors: 'Diploma by a Hair', score };
}

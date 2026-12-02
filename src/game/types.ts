export type MajorId = 'cs' | 'art' | 'premed' | 'undecided';

export type SceneId =
  | 'title'
  | 'bookstore'
  | 'campus_walk'
  | 'dorm'
  | 'library'
  | 'lab'
  | 'apartment'
  | 'roadtrip'
  | 'office'
  | 'abroad'
  | 'graduation'
  | 'sick';

export type GamePhase =
  | 'title'
  | 'setup'
  | 'bookstore'
  | 'playing'
  | 'trail_event'
  | 'minigame'
  | 'gameover';

export type SupplyKey = 'ramen' | 'coldbrew' | 'textbooks' | 'meds';

export interface Supplies {
  ramen: number;
  coldbrew: number;
  textbooks: number;
  meds: number;
}

export interface MajorConfig {
  id: MajorId;
  name: string;
  tagline: string;
  startingCash: number;
  difficultyMultiplier: number;
  difficultyLabel: string;
  startingGpa: number;
  startingHealth: number;
  startingSanity: number;
}

export interface BookstoreItem {
  key: SupplyKey;
  name: string;
  unit: string;
  price: number;
  effectSummary: string;
}

export interface StatDelta {
  cash?: number;
  gpa?: number;
  health?: number;
  sanity?: number;
  ramen?: number;
  coldbrew?: number;
  textbooks?: number;
  meds?: number;
  contractPlague?: boolean;
  curePlague?: boolean;
}

export interface SemesterChoice {
  id: string;
  label: string;
  summary: string;
  outcomeText: string;
  delta: StatDelta;
}

export interface SemesterDef {
  number: number; // 1 to 8
  term: string;
  title: string;
  scene: SceneId;
  description: string;
  choices: [SemesterChoice, SemesterChoice, SemesterChoice];
}

export interface TrailEvent {
  id: string;
  title: string;
  description: string;
  isBad: boolean;
  sceneOverride?: SceneId;
  delta: StatDelta;
}

export interface LogEntry {
  semester: number;
  message: string;
  tone: 'good' | 'warn' | 'bad' | 'info';
}

export type GameOverCause =
  | 'graduated'
  | 'expelled'
  | 'health'
  | 'sanity'
  | 'bankrupt';

export interface GameState {
  phase: GamePhase;
  playerName: string;
  majorId: MajorId;
  dormmates: [string, string, string];
  semester: number; // 1..8
  gpa: number; // 0.00..4.00
  cash: number;
  health: number; // 0..100
  sanity: number; // 0..100
  supplies: Supplies;
  probationSemesters: number; // consecutive semesters finishing < 2.0
  onProbation: boolean;
  hasDormPlague: boolean;
  caffeineBoost: number; // active GPA boost for next semester resolution
  studiedThisSemester: boolean;
  miniGamePlayedThisSemester: boolean;
  activeTrailEvent: TrailEvent | null;
  lastChoiceSummary: string | null;
  lastSemesterDeltaSummary: string[];
  gameOverCause: GameOverCause | null;
  tombstoneReason: string;
  log: LogEntry[];
}

export interface MiniGameResult {
  type: 'bikes' | 'cram';
  cashEarned: number;
  gpaEarned: number;
  sanityDelta: number;
  healthDelta: number;
  summary: string;
}

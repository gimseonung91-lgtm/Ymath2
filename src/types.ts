export type OperationMode = 'plus' | 'minus' | 'mix';
export type SingleOperation = 'plus' | 'minus';
export type ToolType = 'line' | 'chart';
export type MoodType = 'good' | 'soso' | 'bad' | '';
export type ActivityType =
  | 'practice'
  | 'bond'
  | 'tenframe'
  | 'missing'
  | 'story'
  | 'balance';

export interface AppSettings {
  op: OperationMode;
  max: 5 | 10;
  count: number;
  firstCount: number;
  tool: ToolType;
  tts: boolean;
  sound: boolean;
  motion: boolean;
  contrast: boolean;
  font: number;
  reward: string;
}

export interface MathProblem {
  a: number;
  b: number;
  op: SingleOperation;
  ans: number;
}

export interface ProblemLogItem {
  q: string;
  ans: number;
  attempts: number;
  tool: ToolType;
  activity?: string;
  time: string;
}

export interface SessionLogEntry {
  date: string;
  mood: MoodType;
  op: OperationMode;
  count: number;
  correct: number;
  tool: ToolType;
  items: ProblemLogItem[];
}

export interface ActivityCommonProps {
  maxNum: 5 | 10;
  opMode: OperationMode;
  tts: boolean;
  sound: boolean;
  highContrast: boolean;
  onSolved: (logItem: Omit<ProblemLogItem, 'time'>) => void;
}

export type WorksheetCategory =
  | 'line'
  | 'chart'
  | 'bond'
  | 'tenframe'
  | 'missing'
  | 'story'
  | 'balance';

export interface WorksheetQuestion {
  id: string;
  category: WorksheetCategory;
  categoryLabel: string;
  prompt: string;
  answer: number;
  answerDetail: string;
  // Optional structured fields depending on category
  a?: number;
  b?: number;
  op?: SingleOperation;
  whole?: number;
  leftPart?: number;
  frameSize?: 5 | 10;
  given?: number;
  start?: number;
  end?: number;
  storyTheme?: 'pond' | 'apple' | 'butterfly' | 'duck';
  storyLine1?: string;
  storyLine2?: string;
  leftA?: number;
  leftB?: number;
  rightGiven?: number;
}

export interface WorksheetConfig {
  title: string;
  categories: WorksheetCategory[];
  opMode: OperationMode;
  maxNum: 5 | 10;
  count: number;
  includeVisuals: boolean;
  includeNameDate: boolean;
  includeAnswerKey: boolean;
}

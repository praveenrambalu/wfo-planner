export type Grade = 'A-C' | 'D-E';

export type ThemeId = 'default' | 'wfc' | 'wfa' | 'wfo' | 'halloween';

export type DayStatus = 'WFO' | 'Leave' | 'Holiday';

export type MascotMood = 'happy' | 'cautious' | 'warned';

export type EvaluationStatus = 'safe' | 'caution' | 'danger';

export interface PeriodRange {
  start: Date;
  end: Date;
  key: string; // YYYY-MM-DD_YYYY-MM-DD
  label: string; // e.g. "16 Nov - 15 Dec"
  shortRange: string; // e.g. "Nov – Dec"
}

export interface EvaluationCycleInfo {
  cycleNumber: 1 | 2 | 3 | 4;
  label: string; // e.g. "Evaluation Cycle 3 (Nov – Feb)"
  rangeLabel: string; // e.g. "Nov – Feb"
  monthIndex: 1 | 2 | 3;
  months: PeriodRange[];
}

export interface PeriodMetrics {
  totalWorkingDays: number;
  baseQuota: number;
  leaveDays: number;
  holidayDays: number;
  requiredQuota: number;
  plannedDays: number;
  deficit: number;
  extra: number;
  completionPct: number;
  allowanceLoss: number;
  isMet: boolean;
}

export interface MonthEvaluationItem {
  period: PeriodRange;
  monthNumber: 1 | 2 | 3;
  deficit: number;
  metrics: PeriodMetrics;
}

export interface CycleEvaluation {
  totalDeficit: number;
  maxSafeDeficit: number;
  warningThreshold: number;
  bufferRemaining: number;
  status: EvaluationStatus;
  mood: MascotMood;
  months: MonthEvaluationItem[];
}

export interface PlannerSettings {
  grade: Grade;
  theme: ThemeId;
  activePeriodStart: string;
  activePeriodEnd: string;
}

export interface PlannerData {
  settings: PlannerSettings;
  schedules: Record<string, Record<string, DayStatus>>;
}

export type ThemeId = 'default' | 'wfc' | 'wfa' | 'wfo' | 'dark';

export type DayStatus =
  | 'At Office'
  | 'Exception'
  | 'Leave'
  | 'Half Day Leave'
  | 'No Show'
  | 'Holiday';

export type MascotMood = 'happy' | 'cautious' | 'warned';

export type EvaluationStatus = 'safe' | 'caution' | 'danger';

export type ShareRole = 'editor' | 'viewer';

export type LinkAccess = 'restricted' | 'viewer' | 'editor';

export interface PeriodRange {
  start: Date;
  end: Date;
  key: string; // YYYY-MM-DD_YYYY-MM-DD
  label: string; // e.g. "1 Jan - 31 Jan 2026"
  shortRange: string; // e.g. "Jan"
}

export interface EvaluationCycleInfo {
  quarterNumber: 1 | 2 | 3 | 4;
  label: string; // e.g. "Q4 (Jan – Mar 2026)"
  rangeLabel: string; // e.g. "Jan – Mar"
  monthIndex: 1 | 2 | 3;
  months: PeriodRange[];
}

export interface PeriodMetrics {
  totalWeekdays: number;
  holidayDays: number;
  workingDays: number; // totalWeekdays - holidayDays
  atOfficeDays: number;
  exceptionDays: number;
  leaveDays: number;
  halfDayLeaveDays: number;
  attendedDays: number; // At Office + Exception + Leave + Half Day Leave
  noShowDays: number;
  wfoPct: number;
  bonusPct: number;
  isCompliant: boolean;
}

export interface MonthEvaluationItem {
  period: PeriodRange;
  monthNumber: 1 | 2 | 3;
  metrics: PeriodMetrics;
}

export interface CycleEvaluation {
  quarterAttended: number;
  quarterWorkingDays: number;
  quarterNoShow: number;
  quarterPct: number;
  bonusPct: number;
  anticipatedBonus: number;
  isCompliant: boolean;
  status: EvaluationStatus;
  mood: MascotMood;
  months: MonthEvaluationItem[];
}

export interface PlannerSettings {
  theme: ThemeId;
  bonusAmount: number;
  activePeriodStart: string;
  activePeriodEnd: string;
}

export interface PlannerData {
  settings: PlannerSettings;
  schedules: Record<string, Record<string, DayStatus>>;
}

export interface CalendarDocument {
  id: string;
  name: string;
  ownerId: string;
  ownerEmail: string;
  ownerName: string;
  sharedWith: string[];
  sharedRoles: Record<string, ShareRole>;
  linkAccess: LinkAccess;
  settings: PlannerSettings;
  schedules: Record<string, Record<string, DayStatus>>;
  createdAt?: number;
  updatedAt?: number;
}

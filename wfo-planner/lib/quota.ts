import { getHolidayName } from './holidays';
import { getPeriodDates, isWeekendDate, toDateKey } from './periods';
import {
  CycleEvaluation,
  DayStatus,
  EvaluationCycleInfo,
  EvaluationStatus,
  MascotMood,
  MonthEvaluationItem,
  PeriodMetrics,
  PeriodRange,
} from './types';

export interface BonusTier {
  bonusPct: number;
  label: string;
  isCompliant: boolean;
}

export const BONUS_TIERS = [
  { minPct: 85, bonusPct: 100, label: '85% and above = 100% bonus' },
  { minPct: 75, bonusPct: 75, label: '75% and above = 75% bonus' },
  { minPct: 60, bonusPct: 50, label: '60% and above = 50% of bonus' },
] as const;

export function getBonusTier(wfoPct: number): BonusTier {
  if (wfoPct >= 85) {
    return { bonusPct: 100, label: '100% Bonus', isCompliant: true };
  }
  if (wfoPct >= 75) {
    return { bonusPct: 75, label: '75% Bonus', isCompliant: true };
  }
  if (wfoPct >= 60) {
    return { bonusPct: 50, label: '50% Bonus', isCompliant: true };
  }
  return { bonusPct: 0, label: '0% Bonus', isCompliant: false };
}

export function initializePeriodSchedule(period: PeriodRange): Record<string, DayStatus> {
  const dates = getPeriodDates(period);
  const next: Record<string, DayStatus> = {};

  for (const d of dates) {
    if (isWeekendDate(d)) continue;
    const key = toDateKey(d);
    if (getHolidayName(key)) {
      next[key] = 'Holiday';
    } else {
      next[key] = 'At Office';
    }
  }

  return next;
}

export function calculatePeriodMetrics(
  period: PeriodRange,
  schedule: Record<string, DayStatus> | undefined
): PeriodMetrics {
  const dates = getPeriodDates(period);
  let totalWeekdays = 0;
  let holidayDays = 0;
  let atOfficeDays = 0;
  let exceptionDays = 0;
  let leaveDays = 0;
  let halfDayLeaveDays = 0;
  let noShowDays = 0;

  for (const d of dates) {
    if (isWeekendDate(d)) continue;
    totalWeekdays++;
    const status = schedule?.[toDateKey(d)];
    if (status === 'Holiday') holidayDays++;
    else if (status === 'At Office') atOfficeDays++;
    else if (status === 'Exception') exceptionDays++;
    else if (status === 'Leave') leaveDays++;
    else if (status === 'Half Day Leave') halfDayLeaveDays++;
    else if (status === 'No Show') noShowDays++;
  }

  const workingDays = Math.max(0, totalWeekdays - holidayDays);
  const attendedDays = atOfficeDays + exceptionDays + leaveDays + halfDayLeaveDays;
  const wfoPct =
    workingDays === 0 ? 100 : Math.min(100, Math.round((attendedDays / workingDays) * 1000) / 10);
  const tier = getBonusTier(wfoPct);

  return {
    totalWeekdays,
    holidayDays,
    workingDays,
    atOfficeDays,
    exceptionDays,
    leaveDays,
    halfDayLeaveDays,
    attendedDays,
    noShowDays,
    wfoPct,
    bonusPct: tier.bonusPct,
    isCompliant: tier.isCompliant,
  };
}

export function calculateCycleEvaluation(
  cycle: EvaluationCycleInfo,
  schedules: Record<string, Record<string, DayStatus>>,
  bonusAmount: number
): CycleEvaluation {
  const months: MonthEvaluationItem[] = cycle.months.map((period, idx) => {
    const schedule = schedules[period.key] ?? initializePeriodSchedule(period);
    const metrics = calculatePeriodMetrics(period, schedule);
    return {
      period,
      monthNumber: (idx + 1) as 1 | 2 | 3,
      metrics,
    };
  });

  const quarterAttended = months.reduce((sum, item) => sum + item.metrics.attendedDays, 0);
  const quarterWorkingDays = months.reduce((sum, item) => sum + item.metrics.workingDays, 0);
  const quarterNoShow = months.reduce((sum, item) => sum + item.metrics.noShowDays, 0);
  const quarterPct =
    quarterWorkingDays === 0
      ? 100
      : Math.min(100, Math.round((quarterAttended / quarterWorkingDays) * 1000) / 10);

  const tier = getBonusTier(quarterPct);
  const anticipatedBonus = Math.round(((Math.max(0, bonusAmount) * tier.bonusPct) / 100) * 100) / 100;

  let status: EvaluationStatus = 'danger';
  let mood: MascotMood = 'warned';

  if (quarterPct >= 85) {
    status = 'safe';
    mood = 'happy';
  } else if (quarterPct >= 60) {
    status = 'caution';
    mood = 'cautious';
  }

  return {
    quarterAttended,
    quarterWorkingDays,
    quarterNoShow,
    quarterPct,
    bonusPct: tier.bonusPct,
    anticipatedBonus,
    isCompliant: tier.isCompliant,
    status,
    mood,
    months,
  };
}

export function formatBonusNumber(amount: number): string {
  return amount.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function formatCopySummary(
  period: PeriodRange,
  schedule: Record<string, DayStatus>,
  metrics: PeriodMetrics,
  cycle: EvaluationCycleInfo,
  evaluation: CycleEvaluation,
  bonusAmount: number
): string {
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  const complianceText = metrics.isCompliant
    ? 'Quota met — allowance safe! (Compliant)'
    : 'Non-Compliant (Below 60% attendance threshold)';

  const evalStatusText = evaluation.isCompliant
    ? `✅ ${evaluation.quarterPct}% Attendance — Compliant (${evaluation.bonusPct}% bonus)`
    : `🚨 ${evaluation.quarterPct}% Attendance — Non-Compliant (0% bonus)`;

  const dates = getPeriodDates(period);
  const weeks: string[][] = [];
  let currentWeek: string[] = [];

  for (const d of dates) {
    if (d.getDay() === 1 && currentWeek.length > 0) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
    const status = schedule[toDateKey(d)];
    if (status && status !== 'Holiday') {
      currentWeek.push(`- ${dayNames[d.getDay()]}, ${d.getDate()} ${monthNames[d.getMonth()]} (${status})`);
    }
  }
  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  const weekBlocks =
    weeks.length > 0
      ? weeks.map((items, idx) => `Week ${idx + 1}:\n${items.join('\n')}`).join('\n')
      : 'No working dates scheduled.';

  return [
    'WFO Attendance Plan',
    `Period: ${period.label}`,
    `Working Days: ${metrics.workingDays} days (Holidays: ${metrics.holidayDays})`,
    `Office Days Attended (Gain): ${metrics.attendedDays} days (At Office: ${metrics.atOfficeDays}, Exception: ${metrics.exceptionDays}, Leave: ${metrics.leaveDays}, Half Day Leave: ${metrics.halfDayLeaveDays})`,
    `No Show (Loss): ${metrics.noShowDays} days`,
    `Attendance: ${metrics.wfoPct}%`,
    `Status: ${complianceText}`,
    '',
    `Quarter: ${cycle.label} - Month ${cycle.monthIndex}/3`,
    `Quarterly Attendance: ${evaluation.quarterAttended}/${evaluation.quarterWorkingDays} days (${evaluation.quarterPct}%)`,
    `Evaluation: ${evalStatusText}`,
    `Target Bonus: ${formatBonusNumber(bonusAmount)} -> Anticipated: ${formatBonusNumber(evaluation.anticipatedBonus)} (${evaluation.bonusPct}%)`,
    '',
    'Schedule:',
    weekBlocks,
  ].join('\n');
}

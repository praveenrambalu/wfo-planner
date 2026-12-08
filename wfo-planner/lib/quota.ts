import { getHolidayName } from './holidays';
import { getPeriodDates, isWeekendDate, toDateKey } from './periods';
import {
  CycleEvaluation,
  DayStatus,
  EvaluationCycleInfo,
  EvaluationStatus,
  Grade,
  MascotMood,
  MonthEvaluationItem,
  PeriodMetrics,
  PeriodRange,
} from './types';

const ALLOWANCE_PER_DAY = 40000;
const MAX_SAFE_DEFICIT = 9;
const WARNING_THRESHOLD = 10;

export function getBaseQuota(totalWorkingDays: number, grade: Grade): number {
  if (grade === 'A-C') {
    return totalWorkingDays;
  }
  return Math.max(0, totalWorkingDays - 4);
}

export function autoPlanSchedule(
  period: PeriodRange,
  grade: Grade,
  existingSchedule?: Record<string, DayStatus>,
  preserveWfo = false
): Record<string, DayStatus> {
  const dates = getPeriodDates(period);
  const next: Record<string, DayStatus> = {};

  let totalWorkingDays = 0;
  let leaveDays = 0;
  let holidayDays = 0;
  const availableWeekdays: Date[] = [];

  for (const d of dates) {
    if (isWeekendDate(d)) continue;
    totalWorkingDays++;
    const key = toDateKey(d);
    const existing = existingSchedule?.[key];

    if (existing === 'Leave') {
      next[key] = 'Leave';
      leaveDays++;
    } else if (existing === 'Holiday' || (!existingSchedule && getHolidayName(key))) {
      next[key] = 'Holiday';
      holidayDays++;
    } else {
      availableWeekdays.push(d);
      if (preserveWfo && existing === 'WFO') {
        next[key] = 'WFO';
      }
    }
  }

  if (preserveWfo) {
    return next;
  }

  const baseQuota = getBaseQuota(totalWorkingDays, grade);
  const requiredQuota = Math.max(0, baseQuota - leaveDays - holidayDays);

  if (grade === 'A-C') {
    for (const d of availableWeekdays) {
      next[toDateKey(d)] = 'WFO';
    }
    return next;
  }

  // For Grade D-E: prefer skipping Fridays (day === 5) first as WFH
  const nonFridays = availableWeekdays.filter((d) => d.getDay() !== 5);
  const fridays = availableWeekdays.filter((d) => d.getDay() === 5);

  const ordered = [...nonFridays, ...fridays];
  for (let i = 0; i < Math.min(requiredQuota, ordered.length); i++) {
    next[toDateKey(ordered[i])] = 'WFO';
  }

  return next;
}

export function initializePeriodSchedule(period: PeriodRange, grade: Grade): Record<string, DayStatus> {
  return autoPlanSchedule(period, grade);
}

export function calculatePeriodMetrics(
  period: PeriodRange,
  schedule: Record<string, DayStatus> | undefined,
  grade: Grade
): PeriodMetrics {
  const dates = getPeriodDates(period);
  let totalWorkingDays = 0;
  let leaveDays = 0;
  let holidayDays = 0;
  let plannedDays = 0;

  for (const d of dates) {
    if (isWeekendDate(d)) continue;
    totalWorkingDays++;
    const status = schedule?.[toDateKey(d)];
    if (status === 'Leave') leaveDays++;
    else if (status === 'Holiday') holidayDays++;
    else if (status === 'WFO') plannedDays++;
  }

  const baseQuota = getBaseQuota(totalWorkingDays, grade);
  const requiredQuota = Math.max(0, baseQuota - leaveDays - holidayDays);
  const deficit = Math.max(0, requiredQuota - plannedDays);
  const extra = Math.max(0, plannedDays - requiredQuota);
  const completionPct =
    requiredQuota === 0 ? 100 : Math.min(100, Math.round((plannedDays / requiredQuota) * 100));

  return {
    totalWorkingDays,
    baseQuota,
    leaveDays,
    holidayDays,
    requiredQuota,
    plannedDays,
    deficit,
    extra,
    completionPct,
    allowanceLoss: deficit * ALLOWANCE_PER_DAY,
    isMet: deficit === 0,
  };
}

export function calculateCycleEvaluation(
  cycle: EvaluationCycleInfo,
  schedules: Record<string, Record<string, DayStatus>>,
  grade: Grade
): CycleEvaluation {
  const months: MonthEvaluationItem[] = cycle.months.map((period, idx) => {
    const schedule = schedules[period.key] ?? initializePeriodSchedule(period, grade);
    const metrics = calculatePeriodMetrics(period, schedule, grade);
    return {
      period,
      monthNumber: (idx + 1) as 1 | 2 | 3,
      deficit: metrics.deficit,
      metrics,
    };
  });

  const totalDeficit = months.reduce((sum, item) => sum + item.deficit, 0);
  const bufferRemaining = Math.max(0, MAX_SAFE_DEFICIT - totalDeficit);

  let status: EvaluationStatus = 'safe';
  let mood: MascotMood = 'happy';

  if (totalDeficit >= WARNING_THRESHOLD) {
    status = 'danger';
    mood = 'warned';
  } else if (totalDeficit >= 7) {
    status = 'caution';
    mood = 'cautious';
  }

  return {
    totalDeficit,
    maxSafeDeficit: MAX_SAFE_DEFICIT,
    warningThreshold: WARNING_THRESHOLD,
    bufferRemaining,
    status,
    mood,
    months,
  };
}

export function formatCurrencyIDR(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

export function formatCopySummary(
  period: PeriodRange,
  schedule: Record<string, DayStatus>,
  grade: Grade,
  metrics: PeriodMetrics,
  cycle: EvaluationCycleInfo,
  evaluation: CycleEvaluation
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

  let statusLine = 'Quota completed!';
  if (metrics.plannedDays === 0 && metrics.requiredQuota > 0) {
    statusLine = `No office days planned yet (${metrics.requiredQuota} needed)`;
  } else if (metrics.deficit > 0) {
    statusLine = `Only ${metrics.deficit} more office ${metrics.deficit === 1 ? 'day' : 'days'} needed`;
  } else if (metrics.extra > 0) {
    statusLine = `Quota met (+${metrics.extra} extra office ${metrics.extra === 1 ? 'day' : 'days'})`;
  }

  const evalBadge =
    evaluation.status === 'safe'
      ? `✅ ${evaluation.totalDeficit}/${evaluation.maxSafeDeficit} missed (Safe, ${evaluation.bufferRemaining} days buffer remaining)`
      : evaluation.status === 'caution'
        ? `⚠️ ${evaluation.totalDeficit}/${evaluation.maxSafeDeficit} missed (Caution, ${evaluation.bufferRemaining} days buffer remaining)`
        : `🚨 ${evaluation.totalDeficit}/${evaluation.maxSafeDeficit} missed (Warning! Threshold exceeded)`;

  const dates = getPeriodDates(period);
  const weeks: string[][] = [];
  let currentWeek: string[] = [];

  for (const d of dates) {
    if (d.getDay() === 1 && currentWeek.length > 0) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
    const status = schedule[toDateKey(d)];
    if (status === 'WFO') {
      currentWeek.push(`- ${dayNames[d.getDay()]}, ${d.getDate()} ${monthNames[d.getMonth()]}`);
    }
  }
  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  const weekBlocks =
    weeks.length > 0
      ? weeks.map((items, idx) => `Week ${idx + 1}:\n${items.join('\n')}`).join('\n')
      : 'No WFO dates planned.';

  return [
    'WFO Plan',
    `Period: ${period.label.replace(' - ', ' – ')}`,
    `Grade: ${grade}`,
    `Base Quota: ${metrics.baseQuota} days`,
    `Leave: ${metrics.leaveDays} ${metrics.leaveDays === 1 ? 'day' : 'days'}`,
    `Holidays: ${metrics.holidayDays} ${metrics.holidayDays === 1 ? 'day' : 'days'}`,
    `Required: ${metrics.requiredQuota} days`,
    `Planned: ${metrics.plannedDays} days`,
    `Status: ${statusLine}`,
    '',
    `Evaluation: ${cycle.label} - Month ${cycle.monthIndex}/3`,
    `Evaluation Status: ${evalBadge}`,
    '',
    'Planned WFO dates:',
    weekBlocks,
  ].join('\n');
}

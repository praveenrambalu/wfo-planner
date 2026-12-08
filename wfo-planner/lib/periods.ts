import { EvaluationCycleInfo, PeriodRange } from './types';

const SHORT_MONTHS = [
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

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

export function isWeekendDate(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

export function buildPeriodFromStart(startYear: number, startMonth: number): PeriodRange {
  const start = new Date(startYear, startMonth, 16, 0, 0, 0, 0);
  const end = new Date(startYear, startMonth + 1, 15, 0, 0, 0, 0);
  const startMonthName = SHORT_MONTHS[start.getMonth()];
  const endMonthName = SHORT_MONTHS[end.getMonth()];

  return {
    start,
    end,
    key: `${toDateKey(start)}_${toDateKey(end)}`,
    label: `16 ${startMonthName} - 15 ${endMonthName}`,
    shortRange: `${startMonthName} – ${endMonthName}`,
  };
}

export function getPeriodForDate(date: Date): PeriodRange {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();

  if (day >= 16) {
    return buildPeriodFromStart(year, month);
  }
  return buildPeriodFromStart(year, month - 1);
}

export function shiftPeriod(period: PeriodRange, deltaMonths: number): PeriodRange {
  return buildPeriodFromStart(period.start.getFullYear(), period.start.getMonth() + deltaMonths);
}

export function getPeriodDates(period: PeriodRange): Date[] {
  const dates: Date[] = [];
  const cursor = new Date(period.start);
  while (cursor <= period.end) {
    dates.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

export function getEvaluationCycle(period: PeriodRange): EvaluationCycleInfo {
  const startMonth = period.start.getMonth(); // 0..11
  const startYear = period.start.getFullYear();

  let cycleNumber: 1 | 2 | 3 | 4;
  let rangeLabel: string;
  let cycleStartMonth: number;
  let cycleStartYear = startYear;

  if (startMonth >= 4 && startMonth <= 6) {
    // May, Jun, Jul
    cycleNumber = 1;
    rangeLabel = 'May – Aug';
    cycleStartMonth = 4;
  } else if (startMonth >= 7 && startMonth <= 9) {
    // Aug, Sep, Oct
    cycleNumber = 2;
    rangeLabel = 'Aug – Nov';
    cycleStartMonth = 7;
  } else if (startMonth >= 10 || startMonth === 0) {
    // Nov, Dec, Jan
    cycleNumber = 3;
    rangeLabel = 'Nov – Feb';
    cycleStartMonth = 10;
    if (startMonth === 0) {
      cycleStartYear = startYear - 1;
    }
  } else {
    // Feb, Mar, Apr
    cycleNumber = 4;
    rangeLabel = 'Feb – May';
    cycleStartMonth = 1;
  }

  const months: PeriodRange[] = [
    buildPeriodFromStart(cycleStartYear, cycleStartMonth),
    buildPeriodFromStart(cycleStartYear, cycleStartMonth + 1),
    buildPeriodFromStart(cycleStartYear, cycleStartMonth + 2),
  ];

  const foundIdx = months.findIndex((m) => m.key === period.key);
  const monthIndex = ((foundIdx >= 0 ? foundIdx : 0) + 1) as 1 | 2 | 3;

  return {
    cycleNumber,
    label: `Evaluation Cycle ${cycleNumber} (${rangeLabel})`,
    rangeLabel,
    monthIndex,
    months,
  };
}

export interface CalendarGridSlot {
  date: Date | null;
  key: string;
  isWeekend: boolean;
}

export function getCalendarGridSlots(period: PeriodRange): CalendarGridSlot[] {
  const dates = getPeriodDates(period);
  const firstDay = dates[0].getDay(); // 0 = Sun, 1 = Mon, ...
  const leadingEmpty = (firstDay + 6) % 7; // Mon = 0, Sun = 6

  const slots: CalendarGridSlot[] = [];
  for (let i = 0; i < leadingEmpty; i++) {
    slots.push({ date: null, key: `empty-start-${i}`, isWeekend: false });
  }

  for (const d of dates) {
    slots.push({
      date: d,
      key: toDateKey(d),
      isWeekend: isWeekendDate(d),
    });
  }

  const remainder = slots.length % 7;
  if (remainder !== 0) {
    const trailing = 7 - remainder;
    for (let i = 0; i < trailing; i++) {
      slots.push({ date: null, key: `empty-end-${i}`, isWeekend: false });
    }
  }

  return slots;
}

export function formatTooltipDate(date: Date): string {
  const month = SHORT_MONTHS[date.getMonth()];
  return `${month} ${date.getDate()}`;
}

export function formatContextDate(date: Date): string {
  const month = SHORT_MONTHS[date.getMonth()].toUpperCase();
  return `${month} ${date.getDate()}, ${date.getFullYear()}`;
}

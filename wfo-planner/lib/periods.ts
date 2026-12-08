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

export function buildPeriodFromMonth(year: number, month: number): PeriodRange {
  const start = new Date(year, month, 1, 0, 0, 0, 0);
  const end = new Date(year, month + 1, 0, 0, 0, 0, 0);
  const monthName = SHORT_MONTHS[start.getMonth()];

  return {
    start,
    end,
    key: `${toDateKey(start)}_${toDateKey(end)}`,
    label: `1 ${monthName} - ${end.getDate()} ${monthName} ${start.getFullYear()}`,
    shortRange: monthName,
  };
}

export function getPeriodForDate(date: Date): PeriodRange {
  return buildPeriodFromMonth(date.getFullYear(), date.getMonth());
}

export function shiftPeriod(period: PeriodRange, deltaMonths: number): PeriodRange {
  return buildPeriodFromMonth(
    period.start.getFullYear(),
    period.start.getMonth() + deltaMonths
  );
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
  const month = period.start.getMonth(); // 0..11
  const year = period.start.getFullYear();

  let quarterNumber: 1 | 2 | 3 | 4;
  let rangeLabel: string;
  let quarterStartMonth: number;

  if (month >= 3 && month <= 5) {
    // Apr, May, Jun -> Q1
    quarterNumber = 1;
    rangeLabel = 'Apr – Jun';
    quarterStartMonth = 3;
  } else if (month >= 6 && month <= 8) {
    // Jul, Aug, Sep -> Q2
    quarterNumber = 2;
    rangeLabel = 'Jul – Sep';
    quarterStartMonth = 6;
  } else if (month >= 9 && month <= 11) {
    // Oct, Nov, Dec -> Q3
    quarterNumber = 3;
    rangeLabel = 'Oct – Dec';
    quarterStartMonth = 9;
  } else {
    // Jan, Feb, Mar -> Q4
    quarterNumber = 4;
    rangeLabel = 'Jan – Mar';
    quarterStartMonth = 0;
  }

  const months: PeriodRange[] = [
    buildPeriodFromMonth(year, quarterStartMonth),
    buildPeriodFromMonth(year, quarterStartMonth + 1),
    buildPeriodFromMonth(year, quarterStartMonth + 2),
  ];

  const foundIdx = months.findIndex((m) => m.key === period.key);
  const monthIndex = ((foundIdx >= 0 ? foundIdx : 0) + 1) as 1 | 2 | 3;

  return {
    quarterNumber,
    label: `Q${quarterNumber} (${rangeLabel} ${year})`,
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

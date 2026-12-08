export const INDONESIAN_HOLIDAYS: Record<string, string> = {
  // 2025
  '2025-01-01': 'New Year Day',
  '2025-01-27': 'Isra Mikraj',
  '2025-01-29': 'Chinese New Year',
  '2025-03-29': 'Nyepi (Day of Silence)',
  '2025-03-31': 'Eid al-Fitr',
  '2025-04-01': 'Eid al-Fitr Holiday',
  '2025-04-18': 'Good Friday',
  '2025-05-01': 'International Labor Day',
  '2025-05-12': 'Vesak Day',
  '2025-05-29': 'Ascension of Jesus Christ',
  '2025-06-01': 'Pancasila Day',
  '2025-06-06': 'Eid al-Adha',
  '2025-06-27': 'Islamic New Year',
  '2025-08-17': 'Independence Day',
  '2025-09-05': 'Prophet Muhammad Birthday',
  '2025-12-25': 'Christmas Day',

  // 2026
  '2026-01-01': 'New Year Day',
  '2026-01-16': 'Isra Mikraj',
  '2026-02-17': 'Chinese New Year',
  '2026-03-19': 'Nyepi (Day of Silence)',
  '2026-03-21': 'Eid al-Fitr',
  '2026-03-22': 'Eid al-Fitr Holiday',
  '2026-04-03': 'Good Friday',
  '2026-05-01': 'International Labor Day',
  '2026-05-14': 'Ascension of Jesus Christ',
  '2026-05-27': 'Eid al-Adha',
  '2026-05-31': 'Vesak Day',
  '2026-06-01': 'Pancasila Day',
  '2026-06-16': 'Islamic New Year',
  '2026-08-17': 'Independence Day',
  '2026-08-25': 'Prophet Muhammad Birthday',
  '2026-12-25': 'Christmas Day',

  // 2027
  '2027-01-01': 'New Year Day',
  '2027-01-05': 'Isra Mikraj',
  '2027-02-06': 'Chinese New Year',
  '2027-03-09': 'Nyepi (Day of Silence)',
  '2027-03-10': 'Eid al-Fitr',
  '2027-03-11': 'Eid al-Fitr Holiday',
  '2027-03-26': 'Good Friday',
  '2027-05-01': 'International Labor Day',
  '2027-05-06': 'Ascension of Jesus Christ',
  '2027-05-17': 'Eid al-Adha',
  '2027-05-20': 'Vesak Day',
  '2027-06-01': 'Pancasila Day',
  '2027-06-06': 'Islamic New Year',
  '2027-08-15': 'Prophet Muhammad Birthday',
  '2027-08-17': 'Independence Day',
  '2027-12-25': 'Christmas Day',
};

export function getHolidayName(dateKey: string): string | undefined {
  return INDONESIAN_HOLIDAYS[dateKey];
}

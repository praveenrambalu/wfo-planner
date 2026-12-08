import { MascotMood, ThemeId } from './types';

export interface ThemeMeta {
  id: ThemeId;
  chipLabel: string;
  title: string;
  mascotName: string;
  legend: {
    planned: string;
    available: string;
    leave: string;
    holiday: string;
    weekend: string;
  };
  speech: Record<MascotMood, string[]>;
}

export const THEMES: Record<ThemeId, ThemeMeta> = {
  default: {
    id: 'default',
    chipLabel: 'Default Theme',
    title: 'WFO Planner',
    mascotName: 'Planner',
    legend: {
      planned: 'Planned',
      available: 'Available',
      leave: 'Leave',
      holiday: 'Holiday',
      weekend: 'Weekend',
    },
    speech: {
      happy: [
        'All quotas looking clean and on track!',
        'Semma! Attendance score is super solid.',
        'Mass macha, bonus tier locked and loaded!',
      ],
      cautious: [
        'Konjam careful-a iru, keep your WFO days above 85%!',
        'Watch your quarterly attendance percentage closely.',
        'Border-la irukka, plan a few more office days!',
      ],
      warned: [
        'Aiyo! Below 60% attendance — non-compliant alert!',
        'Warning threshold reached! Add more office days.',
        'Macha, immediate-a office po, bonus miss aagidum!',
      ],
    },
  },
  wfc: {
    id: 'wfc',
    chipLabel: 'Cafe',
    title: 'Work From Cafe',
    mascotName: 'Barista Cat',
    legend: {
      planned: 'Planned',
      available: 'Available',
      leave: 'Leave',
      holiday: 'Holiday',
      weekend: 'Weekend',
    },
    speech: {
      happy: [
        'Filter coffee ready, attendance quota-um super safe!',
        'Latte art on point, bonus 100% confirm da!',
        'Chill vibes only — your office days are looking great.',
      ],
      cautious: [
        'Konjam slow down on WFH, cafe-la irundhu office-ku va!',
        'Coffee refill pannalam, but watch that 85% target.',
        '75% tier okay dhaan, aana 85% try pannu macha!',
      ],
      warned: [
        'Aiyo! No Show romba jaasthi aayiduchu, office po!',
        'Below 60% means 0% bonus — time to head to the office!',
        'Coffee break mudinjiduchu, naalaikku pakka office attendance podu!',
      ],
    },
  },
  wfa: {
    id: 'wfa',
    chipLabel: 'Nomad',
    title: 'Work From Anywhere',
    mascotName: 'Nomad Fox',
    legend: {
      planned: 'Planned',
      available: 'Available',
      leave: 'Leave',
      holiday: 'Holiday',
      weekend: 'Weekend',
    },
    speech: {
      happy: [
        'Beach breeze and green compliance — vera level!',
        'Nomad life-um nadakkudhu, 100% bonus-um kedakkudhu!',
        'Smooth sailing! Your quarterly attendance is rock solid.',
      ],
      cautious: [
        'Trip-la irundhaalum konjam attendance-a gavanichiko!',
        'Buffer is getting tight — aim for 85%+ this quarter.',
        'Konjam office days add pannu, full bonus miss pannaadha!',
      ],
      warned: [
        'Emergency! Vacation mode off pannitu office-ku odi va!',
        'Non-compliant alert! You need more office days right away.',
        'Macha, attendance red-la irukku, udane check pannu!',
      ],
    },
  },
  wfo: {
    id: 'wfo',
    chipLabel: 'Office',
    title: 'Work From Office',
    mascotName: 'Office Shiba',
    legend: {
      planned: 'Planned',
      available: 'Available',
      leave: 'Leave',
      holiday: 'Holiday',
      weekend: 'Weekend',
    },
    speech: {
      happy: [
        'Office attendance mass! Allowance & bonus safe!',
        'Regular-a office vandha idhu dhaan gethu!',
        'Peak consistency! 100% bonus tier unlocked.',
      ],
      cautious: [
        'Konjam No Show kammi pannu, 85% easy-a adichidalam.',
        'Almost at the top tier — just a few more office days!',
        'Careful! Don’t let your quarterly percentage slip.',
      ],
      warned: [
        'Alert! Below 60% attendance — allowance at risk!',
        'Naalaikku kandippa office-ku va, illana non-compliant!',
        'Too many No Shows this month. Let’s turn it around!',
      ],
    },
  },
  halloween: {
    id: 'halloween',
    chipLabel: 'Spooky',
    title: 'Haunted Quota',
    mascotName: 'Spooky Pumpkin',
    legend: {
      planned: 'Planned',
      available: 'Available',
      leave: 'Leave',
      holiday: 'Holiday',
      weekend: 'Weekend',
    },
    speech: {
      happy: [
        'Dark mode on, stress mode off — quota safe!',
        'Night owl-a irundhaalum morning office attendance pakka!',
        'Clean slate, green numbers, and 100% bonus!',
      ],
      cautious: [
        'Late night work ok, aana office attendance marandhraadha!',
        'Sitting in the 60–84% zone — push for 85%!',
        'Konjam extra office days pota full bonus confirm.',
      ],
      warned: [
        'Red alert in the dark! Below 60% compliance.',
        'Macha wake up! Attendance percentage romba low-a irukku.',
        'No Show count is too high — plan office days now!',
      ],
    },
  },
};

export const SELECTABLE_THEMES: ThemeId[] = ['wfc', 'wfa', 'wfo', 'halloween'];

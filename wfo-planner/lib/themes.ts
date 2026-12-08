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
      happy: ['All quotas looking clean and on track!'],
      cautious: ['Watch your 3-month buffer closely!'],
      warned: ['Warning threshold reached! Plan more WFO days.'],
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
        'Latte art ready, quota aman! Santai dulu di cafe~',
        'WFO aman, kopinya enak, hidup tenang.',
      ],
      cautious: [
        'Hati-hati ya, jatah bolos udah hampir mepet nih!',
        'Kopi boleh nambah, tapi WFO jangan sampai kurang.',
      ],
      warned: [
        'Waduh! Jatah aman 9 hari lewat! Yuk ke kantor besok!',
        'Alarm evaluasi bunyi nih! Tambah jadwal WFO sekarang.',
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
        'Sunset beach & quota aman! Life is good.',
        'Remote vibes on point, evaluasi tetap hijau!',
      ],
      cautious: [
        'Buffer mulai menipis nih, yuk atur jadwal ke kantor!',
        'Jangan keenakan di pantai, cek lagi kuota 3 bulan!',
      ],
      warned: [
        'Darurat! Segera balik ke kantor sebelum kena SP!',
        'Quota evaluasi merah nih, tambah WFO dulu ya!',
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
        'Semangat ngantor! Tunjangan makan aman sentosa.',
        'Absen kantor mantap, evaluasi 3 bulan aman!',
      ],
      cautious: [
        'Buffer tinggal dikit lagi nih, jangan sampai lewat 9 hari!',
        'Yuk tambah beberapa hari WFO biar aman.',
      ],
      warned: [
        'Bahaya! Sudah lewat batas aman 9 hari!',
        'Ayo isi hari WFO lagi supaya evaluasi aman!',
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
        'Boo! Kuota WFO kamu aman dari kutukan evaluasi~',
        'Seram sih, tapi absen kantormu rapi banget!',
      ],
      cautious: [
        'Hiii... jatah bolosmu tinggal sedikit sebelum tengah malam!',
        'Hati-hati, batas aman 9 hari sudah di depan mata...',
      ],
      warned: [
        'AWAS! Kutukan evaluasi 10 hari sudah aktif! Tambah WFO!',
        'Seram beneran nih! Segera jadwalkan hari ke kantor!',
      ],
    },
  },
};

export const SELECTABLE_THEMES: ThemeId[] = ['wfc', 'wfa', 'wfo', 'halloween'];

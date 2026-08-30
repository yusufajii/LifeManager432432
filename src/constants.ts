export const YEARS = [2026, 2027, 2028, 2029, 2030];

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// ── Routine Checklist Labels ──
export const ROUTINE_LABELS: Record<string, string> = {
  wake_early: 'Wake Early',
  sleep_early: 'Sleep Early',
  morning_bath: 'Morning Bath',
  call_mom: 'Call Mom',
  clean_room: 'Clean Room',
  wash_cloth: 'Wash Clothes',
  night_bath: 'Night Bath',
  no_impulse_buy: 'No Impulse Buy',
};

// ── Prayer Labels ──
export const PRAYER_LABELS: Record<string, string> = {
  tahajud: 'Tahajud',
  fajr_sunnah: 'Fajr Sunnah',
  subuh: 'Subuh',
  dhuha: 'Dhuha',
  dzuhur: 'Dzuhur',
  ashar: 'Ashar',
  maghrib: 'Maghrib',
  isya: 'Isya',
  puasa: 'Puasa',
  rawatib: 'Rawatib',
  quran_reading: 'Quran Reading',
  ashna: 'Ashna',
  hafalan: 'Hafalan',
  no_dusta: 'No Dusta',
  no_bad_words: 'No Bad Words',
  no_xx: 'No XX',
  infaq: 'Infaq',
};


// ── Life Satisfaction Questions ──
export const LS_QUESTIONS = [
  'How satisfied are you with your life today?',
  'How meaningful did your day feel?',
  'How well did your actions reflect your values?',
  'How connected did you feel to people around you?',
  'How optimistic do you feel about tomorrow?',
];

// ── Helpers ──

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function getFirstWeekdayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatTime(time: string): string {
  const [h, m] = time.split(':');
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour}:${m} ${ampm}`;
}

export function getWeekdayName(year: number, month: number, day: number): string {
  return WEEKDAYS[new Date(year, month, day).getDay()];
}

import { tr } from '../i18n/current';

// Teks dihasilkan ikut bahasa semasa. Semua pemanggil menghantar `now` daripada
// useNow(), yang melanggan bahasa, jadi skrin dirender semula bila bahasa bertukar.
export function timeAgo(ts, now = new Date()) {
  if (!ts) return '';
  const ms = now.getTime() - ts.toDate().getTime();
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return tr('time.justNow');
  if (mins < 60) return tr('time.minutesAgo', { n: mins });
  const hours = Math.floor(mins / 60);
  if (hours < 24) return tr('time.hoursAgo', { n: hours });
  return tr('time.daysAgo', { n: Math.floor(hours / 24) });
}
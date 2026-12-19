import { useEffect, useState } from 'react';
import { useLang } from '../context/LanguageContext';
import { tr } from '../i18n/current';

// Ticks so countdowns stay accurate without a new Firestore snapshot.
export function useNow(intervalMs = 30000) {
  // Melanggan bahasa: skrin yang guna useNow (dan timeAgo/deadlineLabel)
  // dirender semula serta-merta bila pengguna tukar bahasa.
  useLang();

  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
}

// Short, honest urgency label from a real Firestore Timestamp deadline.
export function deadlineLabel(deadline, now) {
  if (!deadline) return null;
  const ms = deadline.toDate().getTime() - now.getTime();
  if (ms <= 0) return { label: tr('deadline.closed'), tone: 'amber', urgent: false };

  const hours = ms / 3600000;
  if (hours < 1) {
    const mins = Math.max(1, Math.round(ms / 60000));
    return { label: tr('deadline.minutes', { n: mins }), tone: 'amber', urgent: true };
  }
  if (hours < 24) {
    return { label: tr('deadline.hours', { n: Math.ceil(hours) }), tone: 'amber', urgent: true };
  }
  const days = Math.ceil(hours / 24);
  return { label: tr('deadline.days', { n: days }), tone: 'violet', urgent: false };
}
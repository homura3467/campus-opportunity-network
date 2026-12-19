// Pemalar dan helper untuk chat request-first.
// Nilai had mesti sepadan dengan firestore.rules.

export const INTRO_MAX = 200; // mesej pengenalan
export const MESSAGE_MAX = 1000; // mesej chat
export const RESEND_DAYS = 7; // jeda hantar semula selepas permintaan tak diterima

// ID dokumen tetap: satu permintaan bagi setiap arah per pasangan.
export const requestId = (fromUid, toUid) => `${fromUid}_${toUid}`;
export const blockDocId = (blockerUid, blockedUid) => `${blockerUid}_${blockedUid}`;

export const otherMember = (members, myUid) => (members || []).find((m) => m !== myUid);

function resendDate(req) {
  if (!req?.respondedAt?.toDate) return null;
  return new Date(req.respondedAt.toDate().getTime() + RESEND_DAYS * 86400000);
}

export function canResend(req, now) {
  const d = resendDate(req);
  return !!d && now.getTime() > d.getTime();
}

export function daysUntilResend(req, now) {
  const d = resendDate(req);
  if (!d) return RESEND_DAYS;
  return Math.max(1, Math.ceil((d.getTime() - now.getTime()) / 86400000));
}

// Jam ringkas untuk gelembung mesej, cth. "14:05".
export function clock(ts) {
  if (!ts?.toDate) return '';
  const d = ts.toDate();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
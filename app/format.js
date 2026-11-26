// format.js — small formatting helpers for Indonesian Rupiah and dates.
// Everything here is pure: no network, no storage, no DOM.

export const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

/** Format an amount of Rupiah: 12500000 -> "Rp 12.500.000". */
export function fmtIDR(amount) {
  const n = Math.round(Number(amount) || 0);
  return 'Rp ' + Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Format a signed amount: -642000 -> "-Rp 642.000". */
export function fmtSignedIDR(amount) {
  const n = Math.round(Number(amount) || 0);
  return (n < 0 ? '-' : '') + fmtIDR(n);
}

/** Short Rupiah for chart labels: 12500000 -> "Rp 12,5 jt", 642000 -> "Rp 642 rb". */
export function fmtShortIDR(amount) {
  const n = Math.abs(Math.round(Number(amount) || 0));
  if (n >= 1000000) {
    const v = (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 });
    return 'Rp ' + v + ' jt';
  }
  if (n >= 1000) {
    const v = (n / 1000).toLocaleString('id-ID', { maximumFractionDigits: 0 });
    return 'Rp ' + v + ' rb';
  }
  return fmtIDR(n);
}

/** "2026-11-05" -> "5 Nov 2026". */
export function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTH_SHORT[m - 1]} ${y}`;
}

/** "2026-11" -> "November 2026". */
export function fmtMonth(key) {
  const [y, m] = key.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

/** Escape text for safe insertion into HTML. */
export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Clamp a number between min and max. */
export function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

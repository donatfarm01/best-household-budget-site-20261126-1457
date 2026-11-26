// charts.js — hand-drawn SVG charts, no library and no network.
//
// Two small helpers: a donut for the spending split and grouped bars for the
// monthly trend. Both return SVG strings the views drop into the page.

import { fmtShortIDR } from './format.js';

/** Donut chart of parts [{label, value, color}]; the centre shows the total. */
export function donutSVG(parts, totalLabel) {
  const size = 220;
  const radius = 88;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;
  const total = parts.reduce((s, p) => s + p.value, 0);
  let offset = 0;
  const rings = parts.map((p) => {
    const frac = total > 0 ? p.value / total : 0;
    const len = frac * circumference;
    const ring = `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${p.color}" stroke-width="30" stroke-dasharray="${len.toFixed(1)} ${(circumference - len).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
    offset += len;
    return ring;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Donat pengeluaran per kategori">
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#e9e2d3" stroke-width="30" />
    ${rings}
    <text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="15" font-weight="700" fill="#1f2a1e">${fmtShortIDR(total)}</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11" fill="#6b7280">${totalLabel}</text>
  </svg>`;
}

/** Grouped bars: rows [{month, income, expense}] with short month labels. */
export function barsSVG(rows, labels) {
  const width = 640;
  const height = 260;
  const padLeft = 56;
  const padBottom = 30;
  const padTop = 14;
  const plotW = width - padLeft - 16;
  const plotH = height - padTop - padBottom;
  const max = Math.max(...rows.flatMap((r) => [r.income, r.expense]), 1);
  const groupW = plotW / rows.length;
  const barW = Math.min(26, (groupW - 18) / 2);
  const y = (v) => padTop + plotH - (v / max) * plotH;
  const gridLines = [0.25, 0.5, 0.75, 1].map((f) => {
    const gy = padTop + plotH - f * plotH;
    return `<line x1="${padLeft}" y1="${gy}" x2="${width - 16}" y2="${gy}" stroke="#e9e2d3" stroke-width="1" />
      <text x="${padLeft - 8}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#6b7280">${fmtShortIDR(max * f)}</text>`;
  }).join('');
  const bars = rows.map((r, i) => {
    const gx = padLeft + i * groupW + (groupW - barW * 2 - 6) / 2;
    return `<rect x="${gx}" y="${y(r.income)}" width="${barW}" height="${padTop + plotH - y(r.income)}" rx="3" fill="#2e7d46">
        <title>Pemasukan ${labels[i]}: ${fmtShortIDR(r.income)}</title></rect>
      <rect x="${gx + barW + 6}" y="${y(r.expense)}" width="${barW}" height="${padTop + plotH - y(r.expense)}" rx="3" fill="#d97706">
        <title>Pengeluaran ${labels[i]}: ${fmtShortIDR(r.expense)}</title></rect>
      <text x="${gx + barW + 3}" y="${height - 10}" text-anchor="middle" font-size="12" fill="#374151">${labels[i]}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Grafik pemasukan dan pengeluaran enam bulan terakhir">
    ${gridLines}${bars}
    <g font-size="12" fill="#374151">
      <rect x="${padLeft}" y="2" width="10" height="10" fill="#2e7d46" rx="2" /><text x="${padLeft + 14}" y="11">Pemasukan</text>
      <rect x="${padLeft + 96}" y="2" width="10" height="10" fill="#d97706" rx="2" /><text x="${padLeft + 110}" y="11">Pengeluaran</text>
    </g>
  </svg>`;
}

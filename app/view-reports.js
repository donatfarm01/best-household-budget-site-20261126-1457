// view-reports.js — the reports page: six-month trend, category split,
// biggest single expenses, and plain-language insights the family can act on.

import { MONTH_SHORT, fmtIDR, fmtMonth, fmtShortIDR, esc } from './format.js';
import { budgetStatus, categoryById, getState, monthSummary, trendSeries } from './store.js';
import { barsSVG, donutSVG } from './charts.js';
import { legendDot } from './ui.js';

export function renderReports() {
  const state = getState();
  const s = monthSummary(state.month);
  const trend = trendSeries();
  const labels = trend.map((r) => {
    const [y, m] = r.month.split('-').map(Number);
    return MONTH_SHORT[m - 1] + ' ' + String(y).slice(2);
  });
  const budgets = budgetStatus(state.month);
  const donutParts = budgets
    .filter((b) => b.spent > 0)
    .sort((a, b) => b.spent - a.spent)
    .map((b) => ({ label: b.category.label, value: b.spent, color: b.category.color }));
  const biggest = state.transactions
    .filter((t) => t.date.startsWith(state.month) && t.amount < 0)
    .sort((a, b) => a.amount - b.amount)
    .slice(0, 5);
  const avgExpense = Math.round(trend.reduce((sum, r) => sum + r.expense, 0) / trend.length);
  const avgIncome = Math.round(trend.reduce((sum, r) => sum + r.income, 0) / trend.length);
  const bestMonth = trend.reduce((best, r) => (r.income - r.expense > best.income - best.expense ? r : best), trend[0]);
  const overCats = budgets.filter((b) => b.status === 'over');
  const topCat = budgets.slice().sort((a, b) => b.spent - a.spent)[0];
  const emergency = state.goals.find((g) => g.id === 'goal-1');
  const monthsToEmergency = emergency && s.remaining > 0
    ? Math.max(1, Math.ceil((emergency.target - emergency.saved) / s.remaining))
    : null;

  const html = `
  <section class="page-head">
    <div>
      <h1>Laporan ${fmtMonth(state.month)}</h1>
      <p class="lede">Tren enam bulan, pembagian pengeluaran, dan pengeluaran terbesar — supaya keputusan bulan depan punya dasar.</p>
    </div>
  </section>

  <section class="stat-grid" aria-label="Rata-rata enam bulan">
    <article class="stat"><span class="stat-label">Rata-rata Pemasukan / bln</span><strong class="stat-value in">${fmtIDR(avgIncome)}</strong><span class="stat-note">6 bulan terakhir</span></article>
    <article class="stat"><span class="stat-label">Rata-rata Pengeluaran / bln</span><strong class="stat-value out">${fmtIDR(avgExpense)}</strong><span class="stat-note">6 bulan terakhir</span></article>
    <article class="stat"><span class="stat-label">Bulan Paling Hemat</span><strong class="stat-value">${fmtMonth(bestMonth.month)}</strong><span class="stat-note">Sisa ${fmtIDR(bestMonth.income - bestMonth.expense)}</span></article>
    <article class="stat"><span class="stat-label">Kategori Terbesar</span><strong class="stat-value">${esc(topCat.category.label)}</strong><span class="stat-note">${fmtIDR(topCat.spent)} bulan ini</span></article>
  </section>

  <div class="two-col">
    <section class="card" aria-label="Tren enam bulan">
      <h2>Tren Pemasukan &amp; Pengeluaran</h2>
      ${barsSVG(trend, labels)}
      <p class="muted">Bulan berjalan dihitung dari transaksi yang tercatat; lima bulan sebelumnya adalah rekap keluarga ini.</p>
    </section>

    <section class="card" aria-label="Pembagian pengeluaran">
      <h2>Ke Mana Uang Pergi</h2>
      <div class="donut-wrap">${donutSVG(donutParts, 'pengeluaran')}</div>
      <ul class="legend-list">
        ${donutParts.map((p) => {
          const pct = s.expense > 0 ? Math.round((p.value / s.expense) * 100) : 0;
          return `<li>${legendDot(p.color, p.label)}<span>${pct}% · ${fmtIDR(p.value)}</span></li>`;
        }).join('')}
      </ul>
    </section>
  </div>

  <div class="two-col">
    <section class="card" aria-label="Pengeluaran terbesar bulan ini">
      <h2>Pengeluaran Terbesar Bulan Ini</h2>
      <ol class="big-list">
        ${biggest.map((t) => `<li><span class="tx-desc"><strong>${esc(t.desc)}</strong><small>${esc(categoryById(t.category).label)}</small></span><span class="tx-amount out">${fmtIDR(-t.amount)}</span></li>`).join('')}
      </ol>
      <p class="muted">Pengeluaran besar yang rutin — seperti SPP dan cicilan — wajar. Yang perlu ditengok adalah yang besar dan tidak direncanakan.</p>
    </section>

    <section class="card" aria-label="Yang bisa dilakukan bulan depan">
      <h2>Yang Bisa Dilakukan Bulan Depan</h2>
      <ul class="insights">
        ${overCats.length ? `<li><strong>${overCats.map((b) => esc(b.category.label)).join(' dan ')} melewati anggaran.</strong> ${overCats.map((b) => `${esc(b.category.label)} lebih ${fmtShortIDR(b.spent - b.cap)}`).join('; ')}. Masak di rumah tiga kali seminggu lagi mengembalikan sekitar Rp 400 ribu ke tabungan.</li>` : '<li><strong>Semua kategori masih dalam anggaran.</strong> Pertahankan sampai akhir bulan, dan sisanya bisa dialihkan ke tabungan.</li>'}
        <li><strong>Tingkat tabungan ${s.rate}%.</strong> ${s.rate >= 20 ? 'Sudah di atas patokan 20% — pertahankan, dan alihkan sisa bulan ini ke Dana Darurat.' : 'Masih di bawah patokan 20% — tahan dulu belanja Hiburan minggu depan.'}</li>
        ${emergency ? `<li><strong>Pengeluaran rata-rata ${fmtShortIDR(avgExpense)} per bulan.</strong> Dana Darurat ${fmtIDR(emergency.saved)} dari target ${fmtIDR(emergency.target)}${monthsToEmergency ? ` — dengan sisa seperti bulan ini, target tercapai sekitar ${monthsToEmergency} bulan lagi.` : '.'}</li>` : ''}
        <li><strong>Cek tagihan jatuh tempo.</strong> Iuran RT Rp 50.000 jatuh tempo 30 November, dan asuransi kesehatan Rp 385.000 jatuh tempo 5 Desember.</li>
      </ul>
    </section>
  </div>`;

  return { html, bind() {} };
}

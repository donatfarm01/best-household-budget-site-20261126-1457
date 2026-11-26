// view-dashboard.js — the home page: this month at a glance.
//
// Four summary cards, the spending donut, budget health, the latest
// transactions, upcoming bills, and a snapshot of the savings goals.

import { fmtDate, fmtIDR, fmtMonth, fmtShortIDR, esc } from './format.js';
import {
  budgetStatus, categoryById, getState, monthSummary,
  monthTransactions, setMonth, upcomingBills,
} from './store.js';
import { donutSVG } from './charts.js';
import { legendDot, progressBar } from './ui.js';

function monthNav(current) {
  const [y, m] = current.split('-').map(Number);
  const prev = new Date(y, m - 2, 1);
  const next = new Date(y, m, 1);
  const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  return `<div class="month-nav">
    <button type="button" class="btn btn-ghost" data-month="${key(prev)}" aria-label="Bulan sebelumnya">‹ ${fmtMonth(key(prev))}</button>
    <strong>${fmtMonth(current)}</strong>
    <button type="button" class="btn btn-ghost" data-month="${key(next)}" aria-label="Bulan berikutnya">${fmtMonth(key(next))} ›</button>
  </div>`;
}

export function renderDashboard() {
  const state = getState();
  const s = monthSummary(state.month);
  const budgets = budgetStatus(state.month);
  const over = budgets.filter((b) => b.status === 'over');
  const near = budgets.filter((b) => b.status === 'near');
  const recent = monthTransactions(state.month).slice(0, 6);
  const bills = upcomingBills();
  const donutParts = budgets
    .filter((b) => b.spent > 0)
    .sort((a, b) => b.spent - a.spent)
    .map((b) => ({ label: b.category.label, value: b.spent, color: b.category.color }));
  const topCats = donutParts.slice(0, 5);
  const goals = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target).slice(0, 3);

  const html = `
  <section class="page-head">
    <div>
      <h1>Beranda Keluarga Mahendra</h1>
      <p class="lede">Uang masuk, uang keluar, dan sisa untuk ditabung — semua dalam satu halaman.</p>
    </div>
    ${monthNav(state.month)}
  </section>

  <section class="stat-grid" aria-label="Ringkasan bulan ini">
    <article class="stat"><span class="stat-label">Pemasukan</span><strong class="stat-value in">${fmtIDR(s.income)}</strong><span class="stat-note">${s.count} transaksi bulan ini</span></article>
    <article class="stat"><span class="stat-label">Pengeluaran</span><strong class="stat-value out">${fmtIDR(s.expense)}</strong><span class="stat-note">${fmtShortIDR(s.expense)} dari ${fmtShortIDR(s.income)} pemasukan</span></article>
    <article class="stat"><span class="stat-label">Sisa Bulan Ini</span><strong class="stat-value">${fmtIDR(s.remaining)}</strong><span class="stat-note">Siap dialihkan ke tabungan</span></article>
    <article class="stat"><span class="stat-label">Tingkat Tabungan</span><strong class="stat-value">${s.rate}%</strong><span class="stat-note">${s.rate >= 20 ? 'Di atas target 20% — bagus sekali' : 'Di bawah target 20%'}</span></article>
  </section>

  ${over.length ? `<div class="alert alert-over" role="alert"><strong>Perhatian:</strong> anggaran ${over.map((b) => esc(b.category.label)).join(', ')} sudah terlampaui bulan ini. Lihat <a href="#/anggaran">halaman Anggaran</a> untuk menyesuaikannya.</div>` : ''}
  ${!over.length && near.length ? `<div class="alert alert-near" role="status"><strong>Hampir habis:</strong> anggaran ${near.map((b) => esc(b.category.label)).join(', ')} sudah terpakai ${near.map((b) => b.pct + '%').join(', ')}.</div>` : ''}

  <div class="two-col">
    <section class="card" aria-label="Pengeluaran per kategori">
      <h2>Pengeluaran per Kategori</h2>
      <div class="donut-wrap">${donutSVG(donutParts, 'pengeluaran')}</div>
      <ul class="legend-list">
        ${topCats.map((p) => `<li>${legendDot(p.color, p.label)}<span>${fmtIDR(p.value)}</span></li>`).join('')}
      </ul>
      <p class="card-link"><a href="#/laporan">Lihat laporan lengkap →</a></p>
    </section>

    <section class="card" aria-label="Kesehatan anggaran">
      <h2>Kesehatan Anggaran</h2>
      <ul class="budget-mini">
        ${budgets.slice().sort((a, b) => b.pct - a.pct).slice(0, 5).map((b) => `
          <li>
            <div class="budget-mini-head"><span>${esc(b.category.label)}</span><span>${b.pct}% · ${fmtShortIDR(b.spent)} / ${fmtShortIDR(b.cap)}</span></div>
            ${progressBar(b.pct, b.status === 'over' ? 'over' : b.status === 'near' ? 'near' : 'ok')}
          </li>`).join('')}
      </ul>
      <p class="card-link"><a href="#/anggaran">Atur semua anggaran →</a></p>
    </section>
  </div>

  <div class="two-col">
    <section class="card" aria-label="Transaksi terbaru">
      <h2>Transaksi Terbaru</h2>
      <ul class="tx-list">
        ${recent.map((t) => {
          const c = categoryById(t.category);
          return `<li><span class="tx-dot" style="background:${c.color}"></span>
            <span class="tx-desc"><strong>${esc(t.desc)}</strong><small>${fmtDate(t.date)} · ${esc(c.label)}</small></span>
            <span class="tx-amount ${t.amount >= 0 ? 'in' : 'out'}">${t.amount >= 0 ? '+' : '−'}${fmtIDR(t.amount)}</span></li>`;
        }).join('')}
      </ul>
      <p class="card-link"><a href="#/transaksi">Semua transaksi →</a></p>
    </section>

    <section class="card" aria-label="Tagihan dan tujuan">
      <h2>Tagihan Mendatang</h2>
      ${bills.length ? `<ul class="bill-list">
        ${bills.map((b) => `<li><span><strong>${esc(b.name)}</strong><small>Jatuh tempo ${fmtDate(b.due)}</small></span><span class="bill-amount">${fmtIDR(b.amount)}</span></li>`).join('')}
      </ul>` : '<p class="muted">Semua tagihan sudah lunas. Bagus sekali!</p>'}
      <h2 class="subhead">Tujuan Menabung</h2>
      <ul class="goal-mini">
        ${goals.map((g) => {
          const pct = Math.round((g.saved / g.target) * 100);
          return `<li><div class="budget-mini-head"><span>${esc(g.name)}</span><span>${pct}% · ${fmtShortIDR(g.saved)} / ${fmtShortIDR(g.target)}</span></div>${progressBar(pct, 'ok')}</li>`;
        }).join('')}
      </ul>
      <p class="card-link"><a href="#/tujuan">Semua tujuan →</a></p>
    </section>
  </div>`;

  return {
    html,
    bind(root) {
      root.querySelectorAll('[data-month]').forEach((btn) => {
        btn.addEventListener('click', () => setMonth(btn.dataset.month));
      });
    },
  };
}

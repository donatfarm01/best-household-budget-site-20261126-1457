// view-transactions.js — the full transaction ledger for one month.
//
// Search, category and type filters, a running total for what the filters
// show, and per-row delete. Adding a transaction lives in the header's
// "+ Tambah Transaksi" button, handled by main.js.

import { fmtDate, fmtIDR, fmtMonth, esc } from './format.js';
import { CATEGORIES } from './seed.js';
import { categoryById, deleteTransaction, getState, monthTransactions, setMonth } from './store.js';
import { toast } from './ui.js';

let search = '';
let categoryFilter = 'all';
let typeFilter = 'all';

function filteredList() {
  const state = getState();
  return monthTransactions(state.month).filter((t) => {
    if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
    if (typeFilter === 'in' && t.amount < 0) return false;
    if (typeFilter === 'out' && t.amount >= 0) return false;
    if (search && !`${t.desc} ${t.note}`.toLowerCase().includes(search)) return false;
    return true;
  });
}

function resultsHTML() {
  const list = filteredList();
  let income = 0;
  let expense = 0;
  for (const t of list) {
    if (t.amount >= 0) income += t.amount;
    else expense += -t.amount;
  }
  const rows = list.map((t) => {
    const c = categoryById(t.category);
    return `<tr>
      <td>${fmtDate(t.date)}</td>
      <td><strong>${esc(t.desc)}</strong>${t.note ? `<br><small class="muted">${esc(t.note)}</small>` : ''}</td>
      <td><span class="chip" style="--chip:${c.color}">${esc(c.label)}</span></td>
      <td class="num ${t.amount >= 0 ? 'in' : 'out'}">${t.amount >= 0 ? '+' : '−'}${fmtIDR(t.amount)}</td>
      <td><button type="button" class="btn btn-danger btn-small" data-delete="${t.id}">Hapus</button></td>
    </tr>`;
  }).join('');
  return `
  <p class="results-meta"><strong>${list.length} transaksi</strong> · Pemasukan ${fmtIDR(income)} · Pengeluaran ${fmtIDR(expense)}</p>
  ${list.length ? `<div class="table-wrap"><table class="tx-table">
    <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th><span class="sr-only">Aksi</span></th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div>` : '<p class="empty">Tidak ada transaksi yang cocok dengan filter. Ubah pencarian atau tambah transaksi baru.</p>'}`;
}

export function renderTransactions() {
  const state = getState();
  const [y, m] = state.month.split('-').map(Number);
  const prev = new Date(y, m - 2, 1);
  const next = new Date(y, m, 1);
  const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

  const html = `
  <section class="page-head">
    <div>
      <h1>Transaksi</h1>
      <p class="lede">Semua uang masuk dan keluar ${esc(state.month === '2026-11' ? 'Keluarga Mahendra' : '')} — cari, saring, dan hapus bila salah catat.</p>
    </div>
    <div class="month-nav">
      <button type="button" class="btn btn-ghost" data-month="${key(prev)}" aria-label="Bulan sebelumnya">‹ ${fmtMonth(key(prev))}</button>
      <strong>${fmtMonth(state.month)}</strong>
      <button type="button" class="btn btn-ghost" data-month="${key(next)}" aria-label="Bulan berikutnya">${fmtMonth(key(next))} ›</button>
    </div>
  </section>

  <section class="card filters" aria-label="Saring transaksi">
    <label> Cari <input type="search" id="tx-search" placeholder="cth: pasar, gaji, listrik" value="${esc(search)}"></label>
    <label> Kategori
      <select id="tx-category">
        <option value="all">Semua kategori</option>
        ${CATEGORIES.map((c) => `<option value="${c.id}" ${categoryFilter === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
      </select>
    </label>
    <label> Jenis
      <select id="tx-type">
        <option value="all" ${typeFilter === 'all' ? 'selected' : ''}>Masuk &amp; keluar</option>
        <option value="in" ${typeFilter === 'in' ? 'selected' : ''}>Pemasukan saja</option>
        <option value="out" ${typeFilter === 'out' ? 'selected' : ''}>Pengeluaran saja</option>
      </select>
    </label>
    <button type="button" class="btn btn-secondary" id="tx-reset">Atur Ulang</button>
  </section>

  <section class="card" aria-label="Daftar transaksi">
    <div id="tx-results">${resultsHTML()}</div>
  </section>`;

  return {
    html,
    bind(root) {
      const results = root.querySelector('#tx-results');
      const refresh = () => { results.innerHTML = resultsHTML(); bindDeletes(); };
      const bindDeletes = () => {
        results.querySelectorAll('[data-delete]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const row = btn.closest('tr');
            const desc = row?.querySelector('strong')?.textContent ?? 'transaksi ini';
            if (window.confirm(`Hapus "${desc}" dari catatan?`)) {
              deleteTransaction(btn.dataset.delete);
              toast('Transaksi dihapus.');
              window.dispatchEvent(new CustomEvent('dompetkita:rerender'));
            }
          });
        });
      };
      bindDeletes();
      root.querySelector('#tx-search').addEventListener('input', (ev) => {
        search = ev.target.value.trim().toLowerCase();
        refresh();
      });
      root.querySelector('#tx-category').addEventListener('change', (ev) => {
        categoryFilter = ev.target.value;
        refresh();
      });
      root.querySelector('#tx-type').addEventListener('change', (ev) => {
        typeFilter = ev.target.value;
        refresh();
      });
      root.querySelector('#tx-reset').addEventListener('click', () => {
        search = '';
        categoryFilter = 'all';
        typeFilter = 'all';
        window.dispatchEvent(new CustomEvent('dompetkita:rerender'));
      });
      root.querySelectorAll('[data-month]').forEach((btn) => {
        btn.addEventListener('click', () => setMonth(btn.dataset.month));
      });
    },
  };
}

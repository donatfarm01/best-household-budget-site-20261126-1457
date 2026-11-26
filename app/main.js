// main.js — bootstrap and hash router for DompetKita.
//
// Routes: #/ (Beranda), #/transaksi, #/anggaran, #/tujuan, #/laporan.
// Every view returns { html, bind } — the router injects the HTML, marks
// the active nav link, and lets the view wire its own controls. Any part of
// the app that changes the data dispatches "dompetkita:rerender" and the
// current page is drawn again from the store.

import { CATEGORIES } from './seed.js';
import { getState, addTransaction, resetData } from './store.js';
import { closeModal, openModal, toast } from './ui.js';
import { renderDashboard } from './view-dashboard.js';
import { renderTransactions } from './view-transactions.js';
import { renderBudgets } from './view-budgets.js';
import { renderGoals } from './view-goals.js';
import { renderReports } from './view-reports.js';
import { esc } from './format.js';

const ROUTES = {
  '': renderDashboard,
  transaksi: renderTransactions,
  anggaran: renderBudgets,
  tujuan: renderGoals,
  laporan: renderReports,
};

const viewRoot = document.getElementById('view');

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return ROUTES[hash] ? hash : '';
}

function render() {
  const route = currentRoute();
  const view = ROUTES[route]();
  viewRoot.innerHTML = view.html;
  document.querySelectorAll('.main-nav a').forEach((a) => {
    const active = (a.dataset.route || '') === route;
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (view.bind) view.bind(viewRoot);
  window.scrollTo(0, 0);
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function openAddTransaction() {
  const state = getState();
  const body = openModal('Tambah Transaksi', `
    <form id="add-tx-form">
      <label> Tanggal <input type="date" name="date" value="${todayISO()}" max="${todayISO()}" required></label>
      <label> Keterangan <input type="text" name="desc" maxlength="80" placeholder="cth: Belanja mingguan pasar" required></label>
      <label> Jenis
        <select name="kind">
          <option value="out">Pengeluaran</option>
          <option value="in">Pemasukan</option>
        </select>
      </label>
      <label> Kategori
        <select name="category">
          ${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}
        </select>
      </label>
      <label> Jumlah (Rp) <input type="number" name="amount" min="1000" step="1000" placeholder="50000" required></label>
      <button type="submit" class="btn btn-primary">Simpan Transaksi</button>
    </form>`);
  body.querySelector('#add-tx-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = new FormData(ev.target);
    const amount = Math.abs(Number(data.get('amount')));
    addTransaction({
      date: String(data.get('date')),
      desc: String(data.get('desc')).trim(),
      category: String(data.get('category')),
      amount: data.get('kind') === 'in' ? amount : -amount,
    });
    closeModal();
    toast('Transaksi disimpan.');
    render();
  });
}

function exportData() {
  const blob = new Blob([JSON.stringify(getState(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'dompetkita-data.json';
  a.click();
  URL.revokeObjectURL(url);
  toast('Data diunduh sebagai dompetkita-data.json.');
}

function importData(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!parsed || !Array.isArray(parsed.transactions)) throw new Error('bad file');
      localStorage.setItem('dompetkita-v1', JSON.stringify(parsed));
      window.location.hash = '#/';
      window.location.reload();
    } catch (err) {
      toast('File tidak dikenali sebagai data DompetKita.');
    }
  };
  reader.readAsText(file);
}

document.getElementById('add-tx-btn').addEventListener('click', openAddTransaction);
document.getElementById('export-data-btn').addEventListener('click', exportData);
document.getElementById('import-data-btn').addEventListener('click', () => {
  document.getElementById('import-data-file').click();
});
document.getElementById('import-data-file').addEventListener('change', (ev) => {
  const file = ev.target.files && ev.target.files[0];
  if (file) importData(file);
  ev.target.value = '';
});
document.getElementById('reset-data-btn').addEventListener('click', () => {
  if (window.confirm('Kembalikan semua data ke contoh awal Keluarga Mahendra? Perubahan Anda akan hilang.')) {
    resetData();
    toast('Data dikembalikan ke contoh awal.');
    render();
  }
});

window.addEventListener('hashchange', render);
window.addEventListener('dompetkita:rerender', render);
render();

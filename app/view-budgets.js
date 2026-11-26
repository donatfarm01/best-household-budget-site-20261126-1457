// view-budgets.js — the monthly budget board.
//
// One card per expense category: what was spent against the cap, a progress
// bar that turns amber near the cap and red past it, and an edit control
// for the cap itself. The board answers the question "where is the money
// going, and which envelope is running out?"

import { fmtIDR, fmtShortIDR, esc } from './format.js';
import { budgetStatus, getState, monthSummary, setBudget } from './store.js';
import { closeModal, openModal, progressBar, toast } from './ui.js';

export function renderBudgets() {
  const state = getState();
  const rows = budgetStatus(state.month);
  const totalCap = rows.reduce((s, r) => s + r.cap, 0);
  const totalSpent = rows.reduce((s, r) => s + r.spent, 0);
  const overCount = rows.filter((r) => r.status === 'over').length;
  const nearCount = rows.filter((r) => r.status === 'near').length;

  const html = `
  <section class="page-head">
    <div>
      <h1>Anggaran Bulanan</h1>
      <p class="lede">Setiap kategori punya amplopnya sendiri. Isi amplop di awal bulan, lalu jaga agar pengeluaran tidak meluber.</p>
    </div>
    <div class="stat stat-inline"><span class="stat-label">Total terpakai</span><strong class="stat-value">${fmtIDR(totalSpent)}</strong><span class="stat-note">dari anggaran ${fmtIDR(totalCap)}</span></div>
  </section>

  ${overCount ? `<div class="alert alert-over" role="alert"><strong>${overCount} kategori melewati anggaran:</strong> ${rows.filter((r) => r.status === 'over').map((r) => esc(r.category.label)).join(', ')}. Kurangi belanja di sana, atau naikkan anggarannya bila memang perlu.</div>` : ''}
  ${!overCount && nearCount ? `<div class="alert alert-near" role="status"><strong>${nearCount} kategori hampir habis:</strong> ${rows.filter((r) => r.status === 'near').map((r) => esc(r.category.label)).join(', ')}.</div>` : ''}

  <section class="budget-grid" aria-label="Anggaran per kategori">
    ${rows.map((r) => `
    <article class="card budget-card">
      <div class="budget-head">
        <h2><span class="tx-dot" style="background:${r.category.color}"></span> ${esc(r.category.label)}</h2>
        <span class="budget-pct ${r.status}">${r.pct}%</span>
      </div>
      ${progressBar(r.pct, r.status === 'over' ? 'over' : r.status === 'near' ? 'near' : 'ok')}
      <p class="budget-numbers"><strong>${fmtIDR(r.spent)}</strong> dari ${fmtIDR(r.cap)}</p>
      <p class="budget-left ${r.status}">${r.left >= 0 ? `Sisa ${fmtIDR(r.left)}` : `Lebih ${fmtIDR(-r.left)}`}</p>
      <button type="button" class="btn btn-ghost btn-small" data-edit-budget="${r.category.id}" data-current="${r.cap}">Ubah Anggaran</button>
    </article>`).join('')}
  </section>

  <section class="card tips">
    <h2>Cara keluarga ini memakai anggaran</h2>
    <ul>
      <li><strong>Amplop 50/30/20:</strong> sekitar 50% untuk kebutuhan, 30% untuk keinginan, 20% untuk tabungan — keluarga ini menabung ${monthSummary(state.month).rate}% bulan ini.</li>
      <li><strong>Satu kategori merah bukan bencana:</strong> pindahkan sisa dari kategori yang masih longgar, jangan tambah uang dari luar anggaran.</li>
      <li><strong>Ubah anggaran di awal bulan,</strong> bukan di tengah — supaya angka bulan ini tetap jujur.</li>
    </ul>
  </section>`;

  return {
    html,
    bind(root) {
      root.querySelectorAll('[data-edit-budget]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const catId = btn.dataset.editBudget;
          const current = Number(btn.dataset.current);
          const label = btn.closest('.budget-card').querySelector('h2').textContent.trim();
          const body = openModal(`Ubah anggaran — ${label}`, `
            <form id="budget-form">
              <label> Anggaran bulanan (Rp)
                <input type="number" name="amount" min="0" step="1000" value="${current}" required>
              </label>
              <p class="muted">Anggaran berlaku untuk bulan berjalan dan bulan-bulan berikutnya sampai diubah lagi.</p>
              <button type="submit" class="btn btn-primary">Simpan Anggaran</button>
            </form>`);
          body.querySelector('#budget-form').addEventListener('submit', (ev) => {
            ev.preventDefault();
            const amount = Number(new FormData(ev.target).get('amount'));
            setBudget(catId, amount);
            closeModal();
            toast('Anggaran diperbarui.');
            window.dispatchEvent(new CustomEvent('dompetkita:rerender'));
          });
        });
      });
    },
  };
}

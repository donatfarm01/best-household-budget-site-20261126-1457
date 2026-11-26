// view-goals.js — the savings goals page.
//
// Each goal shows how much is saved toward its target, how much is left,
// and a "Tambah Tabungan" control that moves money into the goal. A new
// goal can be added with a name and a target amount.

import { fmtDate, fmtIDR, fmtShortIDR, esc } from './format.js';
import { addGoal, addToGoal, getState, upcomingBills } from './store.js';
import { closeModal, openModal, progressBar, toast } from './ui.js';

export function renderGoals() {
  const state = getState();
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const bills = upcomingBills();

  const html = `
  <section class="page-head">
    <div>
      <h1>Tujuan Menabung</h1>
      <p class="lede">Menabung lebih mudah kalau ada namanya. Setiap tujuan punya target, dan setiap rupiah yang masuk terlihat.</p>
    </div>
    <div class="stat stat-inline"><span class="stat-label">Total tertabung</span><strong class="stat-value">${fmtIDR(totalSaved)}</strong><span class="stat-note">dari target ${fmtIDR(totalTarget)}</span></div>
  </section>

  <section class="goal-grid" aria-label="Daftar tujuan menabung">
    ${state.goals.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      const left = g.target - g.saved;
      return `<article class="card goal-card">
        <h2>${esc(g.name)}</h2>
        <p class="goal-amount"><strong>${fmtIDR(g.saved)}</strong> dari ${fmtIDR(g.target)}</p>
        ${progressBar(pct, 'ok')}
        <p class="goal-status">${pct >= 100 ? 'Tercapai! Selamat!' : left > 0 ? `Kurang ${fmtIDR(left)} lagi · ${pct}%` : ''}</p>
        ${g.note ? `<p class="muted">${esc(g.note)}</p>` : ''}
        <button type="button" class="btn btn-primary btn-small" data-add-goal="${g.id}">+ Tambah Tabungan</button>
      </article>`;
    }).join('')}
    <article class="card goal-card goal-new">
      <h2>Tujuan Baru</h2>
      <p class="muted">Punya rencana lain? Liburan, gadget, atau dana pendidikan — buat tujuannya di sini.</p>
      <button type="button" class="btn btn-secondary" id="new-goal-btn">+ Buat Tujuan Baru</button>
    </article>
  </section>

  <section class="card" aria-label="Tagihan yang belum lunas">
    <h2>Jangan Lupa Tagihan Ini</h2>
    ${bills.length ? `<ul class="bill-list">
      ${bills.map((b) => `<li><span><strong>${esc(b.name)}</strong><small>Jatuh tempo ${fmtDate(b.due)}</small></span>
        <span class="bill-amount">${fmtIDR(b.amount)}</span>
        <button type="button" class="btn btn-ghost btn-small" data-bill="${b.id}">Tandai Lunas</button></li>`).join('')}
    </ul>` : '<p class="muted">Semua tagihan sudah lunas.</p>'}
    <p class="muted">Menandai tagihan sebagai lunas hanya mengubah catatan di halaman ini — pembayarannya tetap dilakukan di bank atau aplikasi masing-masing.</p>
  </section>`;

  return {
    html,
    bind(root) {
      root.querySelectorAll('[data-add-goal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const goal = getState().goals.find((g) => g.id === btn.dataset.addGoal);
          const body = openModal(`Tambah tabungan — ${goal.name}`, `
            <form id="goal-form">
              <label> Jumlah (Rp)
                <input type="number" name="amount" min="1000" step="1000" value="100000" required>
              </label>
              <p class="muted">Terkumpul sekarang ${fmtIDR(goal.saved)} dari target ${fmtIDR(goal.target)}.</p>
              <button type="submit" class="btn btn-primary">Simpan</button>
            </form>`);
          body.querySelector('#goal-form').addEventListener('submit', (ev) => {
            ev.preventDefault();
            addToGoal(goal.id, Number(new FormData(ev.target).get('amount')));
            closeModal();
            toast(`Tabungan ${goal.name} bertambah.`);
            window.dispatchEvent(new CustomEvent('dompetkita:rerender'));
          });
        });
      });
      root.querySelector('#new-goal-btn').addEventListener('click', () => {
        const body = openModal('Buat tujuan baru', `
          <form id="new-goal-form">
            <label> Nama tujuan <input type="text" name="name" maxlength="60" placeholder="cth: Sepeda untuk Rizky" required></label>
            <label> Target (Rp) <input type="number" name="target" min="1000" step="1000" value="1000000" required></label>
            <button type="submit" class="btn btn-primary">Buat Tujuan</button>
          </form>`);
        body.querySelector('#new-goal-form').addEventListener('submit', (ev) => {
          ev.preventDefault();
          const data = new FormData(ev.target);
          addGoal(String(data.get('name')).trim(), Number(data.get('target')));
          closeModal();
          toast('Tujuan baru dibuat.');
          window.dispatchEvent(new CustomEvent('dompetkita:rerender'));
        });
      });
      root.querySelectorAll('[data-bill]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const { toggleBill } = await import('./store.js');
          toggleBill(btn.dataset.bill);
          toast('Tagihan ditandai lunas.');
          window.dispatchEvent(new CustomEvent('dompetkita:rerender'));
        });
      });
    },
  };
}

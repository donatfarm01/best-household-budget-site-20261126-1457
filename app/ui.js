// ui.js — small shared pieces every page reuses: modal dialog, toast,
// progress bar, and the category legend dot.

import { clamp, esc } from './format.js';

let modalCleanup = null;

/** Open a modal with a title and inner HTML; returns the body element. */
export function openModal(title, innerHTML) {
  closeModal();
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="modal-backdrop" data-close>
    <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="modal-head"><h2>${esc(title)}</h2>
      <button type="button" class="modal-x" data-close aria-label="Tutup">×</button></div>
      <div class="modal-body">${innerHTML}</div>
    </div>
  </div>`;
  const onClick = (ev) => {
    // Close only when the backdrop itself or the x button is clicked.
    // A descendant check would also catch every click inside the dialog
    // (the backdrop is an ancestor of the form), closing the modal
    // before a submit button can fire its form.
    if (ev.target instanceof HTMLElement && ev.target.hasAttribute('data-close')) closeModal();
  };
  const onKey = (ev) => {
    if (ev.key === 'Escape') closeModal();
  };
  root.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  modalCleanup = () => {
    root.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
  };
  const first = root.querySelector('input, select, button:not(.modal-x)');
  if (first) first.focus();
  return root.querySelector('.modal-body');
}

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (root) root.innerHTML = '';
  if (modalCleanup) {
    modalCleanup();
    modalCleanup = null;
  }
}

/** A short confirmation message that fades away on its own. */
export function toast(message) {
  const root = document.getElementById('toast-root');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => el.classList.add('show'), 10);
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 300);
  }, 2600);
}

/** A horizontal progress bar, tone: ok | near | over. */
export function progressBar(pct, tone = 'ok') {
  const shown = clamp(pct, 0, 100);
  return `<div class="bar" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100">
    <span class="bar-fill bar-${tone}" style="width:${shown}%"></span>
  </div>`;
}

/** A coloured dot plus label, for category legends. */
export function legendDot(color, label) {
  return `<span class="legend"><i class="dot" style="background:${color}"></i>${esc(label)}</span>`;
}

// store.js — the household's data: load, save, and derived summaries.
//
// State lives in localStorage under one key, so the family's figures survive
// a reload and never leave their own browser. Everything the views show is
// derived from this state, so every control stays honest about the numbers.

import { CATEGORIES, PAST_MONTHS, freshSeed } from './seed.js';

const STORAGE_KEY = 'dompetkita-v1';

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch (err) {
    // A corrupt copy falls back to the seed rather than breaking the site.
  }
  return freshSeed();
}

export function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // Storage full or blocked: the in-memory copy keeps working.
  }
}

export function getState() {
  return state;
}

export function resetData() {
  state = freshSeed();
  save();
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, label: id, kind: 'expense', color: '#64748b' };
}

export function monthTransactions(monthKey) {
  return state.transactions
    .filter((t) => t.date.startsWith(monthKey))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** Income, expense, remainder and savings rate for one month. */
export function monthSummary(monthKey) {
  const list = monthTransactions(monthKey);
  let income = 0;
  let expense = 0;
  const byCategory = {};
  for (const t of list) {
    if (t.amount >= 0) income += t.amount;
    else expense += -t.amount;
    byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
  }
  const remaining = income - expense;
  const rate = income > 0 ? Math.round((remaining / income) * 100) : 0;
  return { income, expense, remaining, rate, byCategory, count: list.length };
}

/** Budget use per expense category for one month, with status. */
export function budgetStatus(monthKey) {
  const { byCategory } = monthSummary(monthKey);
  return CATEGORIES.filter((c) => c.kind === 'expense').map((c) => {
    const spent = -(byCategory[c.id] || 0);
    const cap = state.budgets[c.id] || 0;
    const pct = cap > 0 ? Math.round((spent / cap) * 100) : 0;
    const status = pct > 100 ? 'over' : pct >= 80 ? 'near' : 'ok';
    return { category: c, spent, cap, left: cap - spent, pct, status };
  });
}

/** Six-month trend: the five seeded months plus the live current month. */
export function trendSeries() {
  const current = monthSummary(state.month);
  const rows = PAST_MONTHS.map((m) => ({ ...m }));
  rows.push({ month: state.month, income: current.income, expense: current.expense });
  return rows;
}

/** Bills not yet paid, soonest due first. */
export function upcomingBills() {
  return state.bills
    .filter((b) => !b.paid)
    .sort((a, b) => (a.due < b.due ? -1 : 1));
}

export function addTransaction({ date, desc, category, amount }) {
  const id = 'tx-' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  state.transactions.push({ id, date, desc, category, amount, note: '' });
  save();
  return id;
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  save();
}

export function setBudget(categoryId, amount) {
  state.budgets[categoryId] = Math.max(0, Math.round(amount) || 0);
  save();
}

export function addToGoal(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return;
  goal.saved = Math.min(goal.target, goal.saved + Math.max(0, Math.round(amount) || 0));
  save();
}

export function addGoal(name, target) {
  const id = 'goal-' + Date.now().toString(36);
  state.goals.push({ id, name, target: Math.max(1, Math.round(target) || 1), saved: 0, note: '' });
  save();
  return id;
}

export function toggleBill(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (bill) {
    bill.paid = !bill.paid;
    save();
  }
}

export function setMonth(monthKey) {
  state.month = monthKey;
  save();
  // Month switches always redraw the current page.
  window.dispatchEvent(new CustomEvent('dompetkita:rerender'));
}

/** All months that have any transaction, newest first. */
export function availableMonths() {
  const keys = new Set(state.transactions.map((t) => t.date.slice(0, 7)));
  keys.add(state.month);
  return [...keys].sort().reverse();
}

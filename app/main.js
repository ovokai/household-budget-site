// Maplewood Budget — entry point: hash router, page rendering and every control's
// behaviour. State is loaded from data.js, kept in memory, and saved to localStorage
// after each change.

import {
  loadState, saveState, resetState, nextId, CURRENT_MONTH,
} from './data.js';
import {
  renderDashboard, renderTransactions, renderBudgets, renderGoals, renderBills,
} from './views.js';

const app = document.getElementById('app');
const navToggle = document.getElementById('navToggle');
const mainNav = document.getElementById('mainNav');

let state = loadState();
let txFilter = { month: CURRENT_MONTH, category: '' };

function currentRoute() {
  const hash = window.location.hash || '#/';
  const path = hash.replace(/^#\/?/, '').split('?')[0];
  return path === '' ? 'dashboard' : path;
}

function setActiveNav(route) {
  for (const link of mainNav.querySelectorAll('a')) {
    link.classList.toggle('active', link.dataset.route === route);
  }
}

function render() {
  const route = currentRoute();
  setActiveNav(route);
  let html = '';
  if (route === 'transactions') html = renderTransactions(state, null, txFilter);
  else if (route === 'budgets') html = renderBudgets(state, null);
  else if (route === 'goals') html = renderGoals(state, null);
  else if (route === 'bills') html = renderBills(state, null);
  else html = renderDashboard(state, null);
  app.innerHTML = html;
  wirePage(route);
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  render();
}

function formValues(form) {
  const values = {};
  for (const field of new FormData(form).entries()) values[field[0]] = field[1];
  return values;
}

function wirePage(route) {
  // Dashboard: restore the sample data.
  const resetBtn = app.querySelector('[data-action="reset-data"]');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state = resetState();
      txFilter = { month: CURRENT_MONTH, category: '' };
      render();
    });
  }

  // Transactions: filters, add form, delete buttons.
  if (route === 'transactions') {
    const filterForm = app.querySelector('#txFilter');
    filterForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const values = formValues(filterForm);
      txFilter = { month: values.month || CURRENT_MONTH, category: values.category || '' };
      render();
    });

    const txForm = app.querySelector('#txForm');
    txForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const values = formValues(txForm);
      const amount = Math.abs(Number(values.amount));
      if (!values.description || !values.date || !amount) return;
      state.transactions.push({
        id: nextId('t'),
        date: values.date,
        description: values.description.trim(),
        category: values.category,
        amount: values.kind === 'income' ? amount : -amount,
      });
      txFilter = { month: values.date.slice(0, 7), category: '' };
      rerender();
    });

    for (const btn of app.querySelectorAll('[data-action="delete-transaction"]')) {
      btn.addEventListener('click', () => {
        state.transactions = state.transactions.filter((t) => t.id !== btn.dataset.id);
        rerender();
      });
    }
  }

  // Budgets: one small form per category limit.
  if (route === 'budgets') {
    for (const form of app.querySelectorAll('[data-budget-form]')) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const values = formValues(form);
        const limit = Number(values.limit);
        if (Number.isFinite(limit) && limit >= 0) {
          state.budgets[form.dataset.budgetForm] = Math.round(limit);
          rerender();
        }
      });
    }
  }

  // Goals: deposit forms and the new-goal form.
  if (route === 'goals') {
    for (const form of app.querySelectorAll('[data-deposit-form]')) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const values = formValues(form);
        const deposit = Number(values.deposit);
        const goal = state.goals.find((g) => g.id === form.dataset.depositForm);
        if (goal && Number.isFinite(deposit) && deposit > 0) {
          goal.saved = Math.round((goal.saved + deposit) * 100) / 100;
          rerender();
        }
      });
    }

    const goalForm = app.querySelector('#goalForm');
    goalForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const values = formValues(goalForm);
      const target = Number(values.target);
      const saved = Number(values.saved) || 0;
      const monthly = Number(values.monthly) || 0;
      if (!values.name || !Number.isFinite(target) || target <= 0) return;
      state.goals.push({
        id: nextId('g'),
        name: values.name.trim(),
        note: 'A new Maplewood goal, added from the Savings Goals page.',
        target: Math.round(target),
        saved: Math.round(saved),
        monthly: Math.round(monthly),
      });
      rerender();
    });
  }

  // Bills: mark paid, add a bill.
  if (route === 'bills') {
    for (const btn of app.querySelectorAll('[data-action="pay-bill"]')) {
      btn.addEventListener('click', () => {
        const bill = state.bills.find((b) => b.id === btn.dataset.id);
        if (bill) {
          bill.paid = true;
          rerender();
        }
      });
    }

    const billForm = app.querySelector('#billForm');
    billForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const values = formValues(billForm);
      const amount = Number(values.amount);
      const dueDay = Math.min(28, Math.max(1, Number(values.dueDay) || 15));
      if (!values.name || !Number.isFinite(amount) || amount <= 0) return;
      state.bills.push({
        id: nextId('b'),
        name: values.name.trim(),
        detail: (values.detail || 'Added from the Bills page').trim(),
        amount: Math.round(amount * 100) / 100,
        dueDay,
        autopay: false,
        paid: false,
      });
      rerender();
    });
  }
}

// Mobile navigation toggle.
navToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(open));
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mainNav.classList.contains('open')) {
    mainNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.focus();
  }
});
mainNav.addEventListener('click', (event) => {
  if (event.target.tagName === 'A') {
    mainNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }
});

window.addEventListener('hashchange', render);
render();

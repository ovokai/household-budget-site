// Maplewood Budget — page renderers. Each function returns the HTML for one hash route
// and wires up that page's forms and buttons. All money math comes from data.js.

import {
  CURRENT_MONTH, CATEGORIES, HOUSEHOLD, categoryLabel, categoryColor, monthTotals, monthLabel, shortMonthLabel,
  spendingByCategory, budgetStatus, totalBudgeted, formatMoney, formatDate, goalEta,
} from './data.js';
import { donutChart, trendChart } from './charts.js';

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function budgetBar(row) {
  const pct = Math.min(row.pct, 100);
  const cls = row.pct > 100 ? 'over' : row.pct > 85 ? 'warn' : '';
  const over = row.pct > 100 ? '<span class="over-tag">Over budget</span>' : '';
  return `<div class="progress-row">
    <div class="progress-top"><span><strong>${escapeHtml(categoryLabel(row.category))}</strong>${over}</span>
    <span class="amt"><b>${formatMoney(row.used)}</b> of ${formatMoney(row.limit)}</span></div>
    <div class="bar" role="progressbar" aria-valuenow="${Math.round(row.pct)}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(categoryLabel(row.category))} budget used"><span class="${cls}" style="width:${pct}%"></span></div>
  </div>`;
}

function upcomingBills(state) {
  const unpaid = state.bills.filter((b) => !b.paid).sort((a, b) => a.dueDay - b.dueDay);
  if (unpaid.length === 0) return '<p class="empty-note">Every bill for November is paid. Nicely done.</p>';
  return unpaid.map((b) => {
    const soon = b.dueDay <= 20 ? ' <span class="due-soon">due soon</span>' : '';
    return `<div class="bill-row"><div class="bill-main">
      <div class="bill-name">${escapeHtml(b.name)}</div>
      <div class="bill-meta">Due November ${b.dueDay}${soon} · ${escapeHtml(b.detail)}</div>
    </div><div class="bill-amount">${formatMoney(b.amount)}</div></div>`;
  }).join('');
}

export function renderDashboard(state, onAction) {
  const totals = monthTotals(state, CURRENT_MONTH);
  const byCat = spendingByCategory(state, CURRENT_MONTH);
  const budgets = budgetStatus(state, CURRENT_MONTH);
  const over = budgets.filter((b) => b.pct > 100);
  const months = ['2026-09', '2026-10', '2026-11'].map((m) => {
    const t = monthTotals(state, m);
    return { month: m, label: shortMonthLabel(m), income: t.income, spending: t.spending };
  });
  const savingsRate = totals.income > 0 ? ((totals.balance / totals.income) * 100).toFixed(0) : '0';
  const recent = [...state.transactions]
    .filter((t) => t.date.startsWith('2026-11'))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 6);

  const alert = over.length > 0
    ? `<div class="callout"><p><strong>Heads up:</strong> ${over.map((b) => escapeHtml(categoryLabel(b.category))).join(', ')} ${over.length === 1 ? 'is' : 'are'} over budget for November. See the <a href="#/budgets">Budgets</a> page to adjust a limit or trim a few purchases.</p></div>`
    : '';

  const recentRows = recent.map((t) => `<tr>
    <td><span class="desc">${escapeHtml(t.description)}</span><br><span class="sub">${formatDate(t.date)}</span></td>
    <td><span class="pill cat-${t.category}">${escapeHtml(categoryLabel(t.category))}</span></td>
    <td class="num ${t.amount > 0 ? 'amount-in' : 'amount-out'}">${t.amount > 0 ? '+' : ''}${formatMoney(t.amount)}</td>
  </tr>`).join('');

  return `<div class="page-head"><div>
    <h1>November at a glance</h1>
    <p class="lede">${escapeHtml(HOUSEHOLD.blurb)}</p>
  </div><a class="btn btn-amber" href="#/transactions">Add a transaction</a></div>
  ${alert}
  <div class="grid grid-4">
    <div class="card stat"><div class="stat-label">Income · Nov</div><div class="stat-value positive">${formatMoney(totals.income)}</div><div class="stat-sub">Salaries plus freelance work</div></div>
    <div class="card stat"><div class="stat-label">Spending · Nov</div><div class="stat-value">${formatMoney(totals.spending)}</div><div class="stat-sub">${totals.count} transactions so far</div></div>
    <div class="card stat"><div class="stat-label">Left over · Nov</div><div class="stat-value ${totals.balance >= 0 ? 'positive' : 'negative'}">${formatMoney(totals.balance)}</div><div class="stat-sub">Income minus spending</div></div>
    <div class="card stat"><div class="stat-label">Savings rate</div><div class="stat-value positive">${savingsRate}%</div><div class="stat-sub">of November income kept</div></div>
  </div>
  <div class="grid grid-dash mt">
    <div class="card">
      <h2>Where November money went</h2>
      <div class="chart-wrap">
        ${donutChart(byCat)}
        <div class="chart-side">
          <div class="big">${formatMoney(totals.spending)}</div>
          <p class="hint">spent across ${byCat.length} categories</p>
          <div class="legend">${byCat.map((r) => `<span><i class="dot" style="background:${categoryColor(r.category)}"></i>${escapeHtml(categoryLabel(r.category))} · ${formatMoney(r.amount)}</span>`).join('')}</div>
        </div>
      </div>
    </div>
    <div class="card">
      <h2>Income vs spending</h2>
      <p class="hint">September to November 2026 — green is money in, amber is money out.</p>
      ${trendChart(months)}
      <p class="hint">November is the strongest month so far: ${formatMoney(totals.balance)} left over after ${formatMoney(totals.spending)} of spending.</p>
    </div>
  </div>
  <div class="grid grid-2 mt">
    <div class="card">
      <h2>Budget progress — November</h2>
      ${budgets.slice(0, 6).map(budgetBar).join('')}
      <p class="mt"><a href="#/budgets">See all ${budgets.length} budgets →</a></p>
    </div>
    <div class="card">
      <h2>Recent transactions</h2>
      <div class="table-scroll"><table>
        <thead><tr><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
        <tbody>${recentRows}</tbody>
      </table></div>
      <p class="mt"><a href="#/transactions">See all transactions →</a></p>
    </div>
  </div>
  <div class="grid grid-2 mt">
    <div class="card">
      <h2>Bills still to pay</h2>
      ${upcomingBills(state)}
      <p class="mt"><a href="#/bills">Manage all bills →</a></p>
    </div>
    <div class="card">
      <h2>Sample data</h2>
      <p>This site ships with three months of sample Maplewood transactions. Everything you change is stored in this browser only.</p>
      <div class="btn-row">
        <button class="btn btn-ghost btn-small" type="button" data-action="reset-data">Restore sample data</button>
        <a class="btn btn-ghost btn-small" href="#/goals">View savings goals</a>
      </div>
    </div>
  </div>`;
}

function monthOptions(state, selected) {
  const months = [...new Set(state.transactions.map((t) => t.date.slice(0, 7)))].sort().reverse();
  return months.map((m) => `<option value="${m}"${m === selected ? ' selected' : ''}>${monthLabel(m)}</option>`).join('');
}

function categoryOptions(selected, includeAll) {
  const all = includeAll ? '<option value="">All categories</option>' : '';
  return all + CATEGORIES.filter((c) => c.id !== 'income').map((c) =>
    `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${c.label}</option>`).join('');
}

export function renderTransactions(state, onAction, filter) {
  const month = filter.month || CURRENT_MONTH;
  const category = filter.category || '';
  let rows = state.transactions
    .filter((t) => t.date.startsWith(month))
    .filter((t) => !category || t.category === category)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const totals = monthTotals(state, month);
  const body = rows.length === 0
    ? '<tr><td colspan="4" class="empty-note">No transactions match this filter yet — try another month or category, or add one below.</td></tr>'
    : rows.map((t) => `<tr>
      <td><span class="desc">${escapeHtml(t.description)}</span><br><span class="sub">${formatDate(t.date)}</span></td>
      <td><span class="pill cat-${t.category}">${escapeHtml(categoryLabel(t.category))}</span></td>
      <td class="num ${t.amount > 0 ? 'amount-in' : 'amount-out'}">${t.amount > 0 ? '+' : ''}${formatMoney(t.amount)}</td>
      <td class="num"><button class="btn btn-ghost btn-small" type="button" data-action="delete-transaction" data-id="${t.id}">Delete</button></td>
    </tr>`).join('');

  return `<div class="page-head"><div>
    <h1>Transactions</h1>
    <p class="lede">Every dollar in and out for the Maplewood household. Filter by month or category, or add a new one — it saves instantly.</p>
  </div></div>
  <div class="card">
    <form class="filters" id="txFilter">
      <div class="field"><label for="fMonth">Month</label><select id="fMonth" name="month">${monthOptions(state, month)}</select></div>
      <div class="field"><label for="fCategory">Category</label><select id="fCategory" name="category">${categoryOptions(category, true)}</select></div>
      <button class="btn btn-primary btn-small" type="submit">Apply filters</button>
    </form>
    <p><strong>${monthLabel(month)}:</strong> ${formatMoney(totals.income)} in · ${formatMoney(totals.spending)} out · <strong>${formatMoney(totals.balance)}</strong> left over (${rows.length} shown)</p>
    <div class="table-scroll"><table>
      <thead><tr><th>What</th><th>Category</th><th class="num">Amount</th><th class="num">Actions</th></tr></thead>
      <tbody>${body}</tbody>
    </table></div>
  </div>
  <div class="card mt">
    <h2>Add a transaction</h2>
    <form id="txForm">
      <div class="form-row">
        <div class="field"><label for="txDesc">Description</label><input id="txDesc" name="description" required maxlength="120" placeholder="e.g. Green Mart weekly shop"></div>
        <div class="field"><label for="txDate">Date</label><input id="txDate" name="date" type="date" value="2026-11-26" required></div>
      </div>
      <div class="form-row">
        <div class="field"><label for="txCategory">Category</label><select id="txCategory" name="category">${categoryOptions('groceries', false)}</select></div>
        <div class="field"><label for="txKind">Type</label><select id="txKind" name="kind"><option value="expense">Spending</option><option value="income">Income</option></select></div>
      </div>
      <div class="form-row">
        <div class="field"><label for="txAmount">Amount (USD)</label><input id="txAmount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
        <div class="field"><label>&nbsp;</label><button class="btn btn-primary" type="submit">Add transaction</button></div>
      </div>
      <p class="hint">Amounts are stored as positive for income and negative for spending. Editing a transaction is easy: delete it here and add the corrected one.</p>
    </form>
  </div>`;
}

export function renderBudgets(state, onAction) {
  const budgets = budgetStatus(state, CURRENT_MONTH);
  const total = totalBudgeted(state);
  const spent = budgets.reduce((sum, b) => sum + b.used, 0);
  const over = budgets.filter((b) => b.pct > 100);
  const note = over.length > 0
    ? `<div class="callout"><p><strong>${over.length} categor${over.length === 1 ? 'y is' : 'ies are'} over budget:</strong> ${over.map((b) => `${escapeHtml(categoryLabel(b.category))} (${formatMoney(b.used - b.limit)} over)`).join(', ')}. Raise a limit below, or plan less spending there next month.</p></div>`
    : `<div class="callout"><p><strong>On track.</strong> No category is over its November limit. The household has ${formatMoney(total - spent)} of budgeted money unspent.</p></div>`;

  const cards = budgets.map((b) => {
    const remaining = b.left >= 0 ? `${formatMoney(b.left)} left` : `${formatMoney(-b.left)} over`;
    return `<div class="card">
      <h3>${escapeHtml(categoryLabel(b.category))}</h3>
      ${budgetBar(b)}
      <p class="hint">${remaining} · ${Math.round(b.pct)}% used</p>
      <form class="inline-form" data-budget-form="${b.category}">
        <label for="limit-${b.category}" class="small">Monthly limit $</label>
        <input id="limit-${b.category}" name="limit" type="number" min="0" step="1" value="${b.limit}" required>
        <button class="btn btn-primary btn-small" type="submit">Save limit</button>
      </form>
    </div>`;
  }).join('');

  return `<div class="page-head"><div>
    <h1>Budgets — November 2026</h1>
    <p class="lede">Monthly limits for each spending category. Change a limit and the progress bar updates right away.</p>
  </div></div>
  ${note}
  <div class="grid grid-3">
    <div class="card stat"><div class="stat-label">Total budgeted</div><div class="stat-value">${formatMoney(total)}</div><div class="stat-sub">across ${budgets.length} categories</div></div>
    <div class="card stat"><div class="stat-label">Spent so far</div><div class="stat-value">${formatMoney(spent)}</div><div class="stat-sub">${formatMoney(total - spent)} of the plan remains</div></div>
    <div class="card stat"><div class="stat-label">Over budget</div><div class="stat-value ${over.length ? 'negative' : 'positive'}">${over.length} categor${over.length === 1 ? 'y' : 'ies'}</div><div class="stat-sub">${over.length ? 'needs attention' : 'everything inside its limit'}</div></div>
  </div>
  <div class="grid grid-2 mt">${cards}</div>`;
}

export function renderGoals(state, onAction) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const overallPct = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;

  const cards = state.goals.map((g) => {
    const pct = Math.min(Math.round((g.saved / g.target) * 100), 100);
    const done = g.saved >= g.target;
    return `<div class="card">
      <h3>${escapeHtml(g.name)}</h3>
      <p class="hint">${escapeHtml(g.note)}</p>
      <div class="progress-row">
        <div class="progress-top"><span class="goal-amount"><b>${formatMoney(g.saved)}</b> of ${formatMoney(g.target)}</span><span>${pct}%</span></div>
        <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(g.name)} progress"><span style="width:${pct}%"></span></div>
      </div>
      <p class="eta">${done ? 'Goal reached — time to celebrate, then pick a new one.' : `On track to reach it in ${goalEta(g)} at ${formatMoney(g.monthly)} a month.`}</p>
      <form class="inline-form" data-deposit-form="${g.id}">
        <label for="dep-${g.id}" class="small">Add a deposit $</label>
        <input id="dep-${g.id}" name="deposit" type="number" min="1" step="1" value="50" required>
        <button class="btn btn-amber btn-small" type="submit">Log deposit</button>
      </form>
    </div>`;
  }).join('');

  return `<div class="page-head"><div>
    <h1>Savings goals</h1>
    <p class="lede">What the Maplewoods are saving for — and how close each goal is. Log a deposit and watch the bar move.</p>
  </div></div>
  <div class="card">
    <h2>All goals together</h2>
    <div class="progress-row">
      <div class="progress-top"><span class="goal-amount"><b>${formatMoney(totalSaved)}</b> saved of ${formatMoney(totalTarget)} planned</span><span>${overallPct}%</span></div>
      <div class="bar" role="progressbar" aria-valuenow="${overallPct}" aria-valuemin="0" aria-valuemax="100" aria-label="All savings goals progress"><span style="width:${overallPct}%"></span></div>
    </div>
    <p class="hint">The household puts aside ${formatMoney(state.goals.reduce((s, g) => s + g.monthly, 0))} a month across these goals, on top of day-to-day spending.</p>
  </div>
  <div class="grid grid-2 mt">${cards}</div>
  <div class="card mt">
    <h2>Start a new goal</h2>
    <form id="goalForm">
      <div class="form-row">
        <div class="field"><label for="goalName">Goal name</label><input id="goalName" name="name" required maxlength="80" placeholder="e.g. New bikes for the kids"></div>
        <div class="field"><label for="goalTarget">Target amount (USD)</label><input id="goalTarget" name="target" type="number" min="1" step="1" required placeholder="1000"></div>
      </div>
      <div class="form-row">
        <div class="field"><label for="goalSaved">Already saved (USD)</label><input id="goalSaved" name="saved" type="number" min="0" step="1" value="0" required></div>
        <div class="field"><label for="goalMonthly">Monthly contribution (USD)</label><input id="goalMonthly" name="monthly" type="number" min="0" step="1" value="100" required></div>
      </div>
      <button class="btn btn-primary" type="submit">Add goal</button>
    </form>
  </div>`;
}

export function renderBills(state, onAction) {
  const sorted = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
  const unpaid = sorted.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidTotal = sorted.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);

  const rows = sorted.map((b) => {
    const status = b.paid
      ? '<span class="paid-tag">Paid</span>'
      : `<button class="btn btn-amber btn-small" type="button" data-action="pay-bill" data-id="${b.id}">Mark paid</button>`;
    const due = b.dueDay <= 20 && !b.paid ? `<span class="due-soon">Due Nov ${b.dueDay} — soon</span>` : `Due Nov ${b.dueDay}`;
    return `<div class="bill-row"><div class="bill-main">
      <div class="bill-name">${escapeHtml(b.name)}</div>
      <div class="bill-meta">${escapeHtml(b.detail)} · ${due}${b.autopay ? ' · autopay on' : ' · pay manually'}</div>
    </div>
    <div class="bill-amount">${formatMoney(b.amount)}</div>
    <div>${status}</div>
  </div>`;
  }).join('');

  return `<div class="page-head"><div>
    <h1>Bills — November 2026</h1>
    <p class="lede">The household's fixed bills for the month. Mark each one paid as it clears, and add any bill we missed.</p>
  </div></div>
  <div class="grid grid-3">
    <div class="card stat"><div class="stat-label">Still to pay</div><div class="stat-value ${unpaidTotal > 0 ? 'negative' : 'positive'}">${formatMoney(unpaidTotal)}</div><div class="stat-sub">${unpaid.length} bill${unpaid.length === 1 ? '' : 's'} outstanding</div></div>
    <div class="card stat"><div class="stat-label">Already paid</div><div class="stat-value positive">${formatMoney(paidTotal)}</div><div class="stat-sub">${sorted.length - unpaid.length} of ${sorted.length} bills settled</div></div>
    <div class="card stat"><div class="stat-label">Monthly total</div><div class="stat-value">${formatMoney(unpaidTotal + paidTotal)}</div><div class="stat-sub">all fixed bills for November</div></div>
  </div>
  <div class="card mt">
    <h2>November bills</h2>
    ${rows}
  </div>
  <div class="card mt">
    <h2>Add a bill</h2>
    <form id="billForm">
      <div class="form-row">
        <div class="field"><label for="billName">Bill name</label><input id="billName" name="name" required maxlength="80" placeholder="e.g. Piano lessons"></div>
        <div class="field"><label for="billDetail">Details</label><input id="billDetail" name="detail" maxlength="120" placeholder="e.g. Weekly lessons for Maya"></div>
      </div>
      <div class="form-row">
        <div class="field"><label for="billAmount">Amount (USD)</label><input id="billAmount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
        <div class="field"><label for="billDay">Due day of month</label><input id="billDay" name="dueDay" type="number" min="1" max="28" value="15" required></div>
      </div>
      <button class="btn btn-primary" type="submit">Add bill</button>
    </form>
  </div>`;
}

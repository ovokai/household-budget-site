// Maplewood Budget — sample household data and local state.
// The Maplewoods are a fictional family of four. Figures are in US dollars and cover
// September to November 2026. Everything lives in localStorage under one key, so a
// household's edits survive a refresh and never leave the browser.

export const STORAGE_KEY = 'maplewood-budget-v1';
export const CURRENT_MONTH = '2026-11';

// The household this site is built for — a fictional family of four.
export const HOUSEHOLD = {
  name: 'Maplewood',
  members: 'Daniel, Priya, Maya (11) and Leo (8)',
  blurb: 'The Maplewood household — Daniel, Priya, Maya (11) and Leo (8). Income, spending and savings for November 2026.',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2c4d7d' },
  { id: 'groceries', label: 'Groceries', color: '#2e7d4f' },
  { id: 'dining', label: 'Dining Out', color: '#c98a1b' },
  { id: 'transport', label: 'Transport', color: '#6b4fa1' },
  { id: 'utilities', label: 'Utilities', color: '#1f7a74' },
  { id: 'entertainment', label: 'Entertainment', color: '#b34a7c' },
  { id: 'health', label: 'Health', color: '#2f6fb2' },
  { id: 'shopping', label: 'Shopping', color: '#a05a28' },
  { id: 'kids', label: 'Kids & School', color: '#6d7f1e' },
  { id: 'savings', label: 'Savings', color: '#1e4d33' },
  { id: 'income', label: 'Income', color: '#2e7d4f' },
];

export function categoryLabel(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.label : id;
}

export function categoryColor(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.color : '#6b7263';
}

// Monthly budget limits per spending category (dollars).
const DEFAULT_BUDGETS = {
  housing: 1850,
  groceries: 720,
  dining: 320,
  transport: 380,
  utilities: 310,
  entertainment: 180,
  health: 240,
  shopping: 300,
  kids: 350,
  savings: 800,
};

// Savings goals: target, saved so far, and a monthly contribution for the ETA.
const DEFAULT_GOALS = [
  { id: 'g-emergency', name: 'Emergency fund', note: 'Six months of essentials, kept in a high-yield savings account.', target: 12000, saved: 8400, monthly: 400 },
  { id: 'g-vacation', name: 'Family vacation — Oregon coast', note: 'A week by the sea next summer: cabin, gas and meals out.', target: 4500, saved: 2150, monthly: 250 },
  { id: 'g-car', name: 'Replace the family car', note: 'Trade in the 2014 wagon for a newer used SUV, no loan if we can help it.', target: 18000, saved: 6300, monthly: 500 },
  { id: 'g-renovation', name: 'Kitchen refresh', note: 'New countertops, paint and a quieter dishwasher.', target: 9000, saved: 1200, monthly: 200 },
];

// Fixed monthly bills: amount, day of the month, and whether November's is paid.
const DEFAULT_BILLS = [
  { id: 'b-mortgage', name: 'Mortgage', detail: 'Maplewood home loan, escrow included', amount: 1850, dueDay: 1, autopay: true, paid: true },
  { id: 'b-electric', name: 'Electric bill', detail: 'City power utility, varies with the season', amount: 148, dueDay: 12, autopay: false, paid: true },
  { id: 'b-internet', name: 'Internet', detail: 'Home broadband, 500 Mbps plan', amount: 79, dueDay: 15, autopay: true, paid: true },
  { id: 'b-water', name: 'Water & sewer', detail: 'City water, quarterly meter read', amount: 64, dueDay: 18, autopay: false, paid: false },
  { id: 'b-phone', name: 'Mobile phones', detail: 'Two lines, family plan', amount: 112, dueDay: 20, autopay: true, paid: false },
  { id: 'b-insurance', name: 'Car insurance', detail: 'Two cars, full coverage', amount: 168, dueDay: 22, autopay: true, paid: false },
  { id: 'b-gym', name: 'Gym membership', detail: 'Family membership, Maplewood Athletic Club', amount: 45, dueDay: 5, autopay: true, paid: true },
  { id: 'b-streaming', name: 'Streaming bundle', detail: 'Movies and kids shows, monthly plan', amount: 16, dueDay: 9, autopay: true, paid: true },
];

// Transactions: amount > 0 is money in, < 0 is money out. Dates are ISO days.
const DEFAULT_TRANSACTIONS = [
  // ---- November 2026 ----
  { id: 't-1101', date: '2026-11-01', description: 'Daniel — salary, Northgate Design Studio', category: 'income', amount: 5400 },
  { id: 't-1102', date: '2026-11-01', description: 'Priya — salary, Riverside Clinic', category: 'income', amount: 4100 },
  { id: 't-1103', date: '2026-11-01', description: 'Mortgage payment', category: 'housing', amount: -1850 },
  { id: 't-1104', date: '2026-11-02', description: 'Green Mart weekly shop', category: 'groceries', amount: -186.40 },
  { id: 't-1105', date: '2026-11-03', description: 'Gas — Maplewood Fuel', category: 'transport', amount: -52.10 },
  { id: 't-1106', date: '2026-11-05', description: 'Gym membership', category: 'health', amount: -45 },
  { id: 't-1107', date: '2026-11-06', description: 'Pizza night — Tony’s Slice House', category: 'dining', amount: -48.75 },
  { id: 't-1108', date: '2026-11-08', description: 'Green Mart weekly shop', category: 'groceries', amount: -164.20 },
  { id: 't-1109', date: '2026-11-09', description: 'Streaming bundle', category: 'entertainment', amount: -16 },
  { id: 't-1110', date: '2026-11-10', description: 'Kids’ school lunch top-up', category: 'kids', amount: -60 },
  { id: 't-1111', date: '2026-11-11', description: 'Pharmacy — flu shots and vitamins', category: 'health', amount: -74.50 },
  { id: 't-1112', date: '2026-11-12', description: 'Electric bill', category: 'utilities', amount: -148 },
  { id: 't-1113', date: '2026-11-13', description: 'Priya — weekend clinic shift', category: 'income', amount: 320 },
  { id: 't-1114', date: '2026-11-14', description: 'New winter coats for the kids', category: 'shopping', amount: -132.90 },
  { id: 't-1115', date: '2026-11-15', description: 'Internet bill', category: 'utilities', amount: -79 },
  { id: 't-1116', date: '2026-11-16', description: 'Green Mart weekly shop', category: 'groceries', amount: -178.55 },
  { id: 't-1117', date: '2026-11-17', description: 'Bus passes — monthly', category: 'transport', amount: -96 },
  { id: 't-1118', date: '2026-11-18', description: 'Dinner out — Harbor Bistro', category: 'dining', amount: -86.40 },
  { id: 't-1119', date: '2026-11-20', description: 'Movie night — family tickets', category: 'entertainment', amount: -54 },
  { id: 't-1120', date: '2026-11-21', description: 'Green Mart weekly shop', category: 'groceries', amount: -171.30 },
  { id: 't-1121', date: '2026-11-22', description: 'Transfer to emergency fund', category: 'savings', amount: -400 },
  { id: 't-1122', date: '2026-11-23', description: 'Oil change and tire check', category: 'transport', amount: -118.75 },
  { id: 't-1123', date: '2026-11-24', description: 'Thanksgiving groceries — turkey and sides', category: 'groceries', amount: -142.80 },
  { id: 't-1124', date: '2026-11-25', description: 'Daniel — freelance logo work', category: 'income', amount: 450 },
  // ---- October 2026 ----
  { id: 't-1001', date: '2026-10-01', description: 'Daniel — salary, Northgate Design Studio', category: 'income', amount: 5400 },
  { id: 't-1002', date: '2026-10-01', description: 'Priya — salary, Riverside Clinic', category: 'income', amount: 4100 },
  { id: 't-1003', date: '2026-10-01', description: 'Mortgage payment', category: 'housing', amount: -1850 },
  { id: 't-1004', date: '2026-10-03', description: 'Green Mart weekly shop', category: 'groceries', amount: -192.10 },
  { id: 't-1005', date: '2026-10-06', description: 'Gas — Maplewood Fuel', category: 'transport', amount: -48.60 },
  { id: 't-1006', date: '2026-10-09', description: 'Dentist check-up — both kids', category: 'health', amount: -120 },
  { id: 't-1007', date: '2026-10-10', description: 'Green Mart weekly shop', category: 'groceries', amount: -176.45 },
  { id: 't-1008', date: '2026-10-12', description: 'Electric bill', category: 'utilities', amount: -131 },
  { id: 't-1009', date: '2026-10-14', description: 'School fundraiser — bake sale', category: 'kids', amount: -35 },
  { id: 't-1010', date: '2026-10-16', description: 'Dinner out — Harbor Bistro', category: 'dining', amount: -92.30 },
  { id: 't-1011', date: '2026-10-18', description: 'Green Mart weekly shop', category: 'groceries', amount: -188.90 },
  { id: 't-1012', date: '2026-10-21', description: 'New shoes for Maya', category: 'shopping', amount: -78.50 },
  { id: 't-1013', date: '2026-10-23', description: 'Transfer to emergency fund', category: 'savings', amount: -400 },
  { id: 't-1014', date: '2026-10-25', description: 'Green Mart weekly shop', category: 'groceries', amount: -169.75 },
  { id: 't-1015', date: '2026-10-27', description: 'Halloween costumes and candy', category: 'entertainment', amount: -96.40 },
  { id: 't-1016', date: '2026-10-28', description: 'Car insurance — monthly premium', category: 'transport', amount: -168 },
  { id: 't-1017', date: '2026-10-30', description: 'Daniel — freelance illustration', category: 'income', amount: 280 },
  // ---- September 2026 ----
  { id: 't-0901', date: '2026-09-01', description: 'Daniel — salary, Northgate Design Studio', category: 'income', amount: 5400 },
  { id: 't-0902', date: '2026-09-01', description: 'Priya — salary, Riverside Clinic', category: 'income', amount: 4100 },
  { id: 't-0903', date: '2026-09-01', description: 'Mortgage payment', category: 'housing', amount: -1850 },
  { id: 't-0904', date: '2026-09-04', description: 'Green Mart weekly shop', category: 'groceries', amount: -184.60 },
  { id: 't-0905', date: '2026-09-07', description: 'School supplies — notebooks and pens', category: 'kids', amount: -112.40 },
  { id: 't-0906', date: '2026-09-09', description: 'Gas — Maplewood Fuel', category: 'transport', amount: -55.20 },
  { id: 't-0907', date: '2026-09-11', description: 'Green Mart weekly shop', category: 'groceries', amount: -171.80 },
  { id: 't-0908', date: '2026-09-13', description: 'Dinner out — Harbor Bistro', category: 'dining', amount: -78.90 },
  { id: 't-0909', date: '2026-09-15', description: 'Electric bill', category: 'utilities', amount: -162 },
  { id: 't-0910', date: '2026-09-17', description: 'Soccer fees — fall season', category: 'kids', amount: -140 },
  { id: 't-0911', date: '2026-09-19', description: 'Green Mart weekly shop', category: 'groceries', amount: -179.30 },
  { id: 't-0912', date: '2026-09-22', description: 'Transfer to emergency fund', category: 'savings', amount: -400 },
  { id: 't-0913', date: '2026-09-24', description: 'New desk lamp and bookshelf', category: 'shopping', amount: -94.25 },
  { id: 't-0914', date: '2026-09-26', description: 'Green Mart weekly shop', category: 'groceries', amount: -166.10 },
  { id: 't-0915', date: '2026-09-28', description: 'Priya — weekend clinic shift', category: 'income', amount: 320 },
  { id: 't-0916', date: '2026-09-30', description: 'Family board-game night snacks', category: 'entertainment', amount: -28.60 },
];

function seedState() {
  return {
    budgets: { ...DEFAULT_BUDGETS },
    goals: DEFAULT_GOALS.map((g) => ({ ...g })),
    bills: DEFAULT_BILLS.map((b) => ({ ...b })),
    transactions: DEFAULT_TRANSACTIONS.map((t) => ({ ...t })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return seedState();
    return {
      budgets: { ...DEFAULT_BUDGETS, ...(parsed.budgets || {}) },
      goals: Array.isArray(parsed.goals) ? parsed.goals : seedState().goals,
      bills: Array.isArray(parsed.bills) ? parsed.bills : seedState().bills,
      transactions: parsed.transactions,
    };
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

// ---- Derived figures -------------------------------------------------------

export function monthOf(date) {
  return date.slice(0, 7);
}

export function transactionsIn(state, month) {
  return state.transactions.filter((t) => monthOf(t.date) === month);
}

export function monthTotals(state, month) {
  const rows = transactionsIn(state, month);
  let income = 0;
  let spending = 0;
  for (const t of rows) {
    if (t.amount > 0) income += t.amount;
    else spending += -t.amount;
  }
  return { income, spending, balance: income - spending, count: rows.length };
}

export function spendingByCategory(state, month) {
  const totals = {};
  for (const t of transactionsIn(state, month)) {
    if (t.amount >= 0 || t.category === 'income') continue;
    totals[t.category] = (totals[t.category] || 0) + -t.amount;
  }
  return Object.entries(totals)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function budgetStatus(state, month) {
  const spent = spendingByCategory(state, month);
  const spentById = Object.fromEntries(spent.map((s) => [s.category, s.amount]));
  return Object.entries(state.budgets).map(([category, limit]) => {
    const used = spentById[category] || 0;
    return { category, limit, used, left: limit - used, pct: limit > 0 ? (used / limit) * 100 : 0 };
  });
}

export function totalBudgeted(state) {
  return Object.values(state.budgets).reduce((sum, v) => sum + v, 0);
}

export function monthLabel(month) {
  const [year, m] = month.split('-').map(Number);
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${names[m - 1]} ${year}`;
}

export function shortMonthLabel(month) {
  return monthLabel(month).split(' ')[0].slice(0, 3);
}

export function formatMoney(amount) {
  const sign = amount < 0 ? '−' : '';
  return `${sign}$${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatDate(date) {
  const [y, m, d] = date.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[m - 1]} ${d}, ${y}`;
}

export function goalEta(goal) {
  if (goal.saved >= goal.target) return 'Reached';
  if (!goal.monthly || goal.monthly <= 0) return 'No monthly plan';
  const months = Math.ceil((goal.target - goal.saved) / goal.monthly);
  if (months === 1) return 'about 1 month';
  if (months < 12) return `about ${months} months`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest === 0 ? `about ${years} year${years > 1 ? 's' : ''}` : `about ${years} yr ${rest} mo`;
}

export function nextId(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
}

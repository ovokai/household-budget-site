// Maplewood Budget — hand-drawn SVG charts, no libraries.
// donutChart renders a spending breakdown; trendChart renders grouped income-vs-spending bars.

import { categoryColor, categoryLabel } from './data.js';

function polar(cx, cy, radius, angleDeg) {
  const angle = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
}

function arcPath(cx, cy, radius, startAngle, endAngle) {
  const [sx, sy] = polar(cx, cy, radius, startAngle);
  const [ex, ey] = polar(cx, cy, radius, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${radius} ${radius} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
}

// rows: [{ category, amount }] — slices in descending order.
export function donutChart(rows, size = 220) {
  const total = rows.reduce((sum, r) => sum + r.amount, 0);
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 14;
  const inner = radius - 40;
  if (total <= 0 || rows.length === 0) {
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="No spending recorded yet">
      <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#ece7d6" stroke-width="34"/>
      <text x="${cx}" y="${cy}" text-anchor="middle" font-size="15" fill="#6b7263">No spending</text>
    </svg>`;
  }
  let angle = 0;
  let paths = '';
  for (const row of rows) {
    const share = row.amount / total;
    const sweep = Math.max(share * 360 - 1.5, 0.5);
    const start = angle;
    const end = angle + sweep;
    const outer = arcPath(cx, cy, radius, start, end);
    const [ix, iy] = polar(cx, cy, inner, end);
    const [jx, jy] = polar(cx, cy, inner, start);
    const large = sweep > 180 ? 1 : 0;
    paths += `<path d="${outer} L ${ix.toFixed(2)} ${iy.toFixed(2)} A ${inner} ${inner} 0 ${large} 0 ${jx.toFixed(2)} ${jy.toFixed(2)} Z" fill="${categoryColor(row.category)}"><title>${categoryLabel(row.category)}: $${row.amount.toFixed(2)}</title></path>`;
    angle = end + 1.5;
  }
  const pct = ((rows[0].amount / total) * 100).toFixed(0);
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category donut chart">
    ${paths}
    <text x="${cx}" y="${cy - 10}" text-anchor="middle" font-size="13" fill="#6b7263">Top category</text>
    <text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="20" font-weight="800" fill="#143626">${categoryLabel(rows[0].category)}</text>
    <text x="${cx}" y="${cy + 34}" text-anchor="middle" font-size="16" font-weight="700" fill="#6b7263">${pct}%</text>
  </svg>`;
}

// months: [{ month, income, spending }] — grouped vertical bars.
export function trendChart(months, width = 520, height = 260) {
  const padLeft = 56;
  const padBottom = 30;
  const padTop = 16;
  const plotW = width - padLeft - 16;
  const plotH = height - padTop - padBottom;
  const maxVal = Math.max(...months.flatMap((m) => [m.income, m.spending]), 1);
  const niceMax = Math.ceil(maxVal / 2000) * 2000;
  const groupW = plotW / months.length;
  const barW = Math.min(34, groupW / 3.4);
  const yFor = (v) => padTop + plotH - (v / niceMax) * plotH;

  let grid = '';
  for (let step = 0; step <= 4; step++) {
    const value = (niceMax / 4) * step;
    const y = yFor(value);
    grid += `<line x1="${padLeft}" y1="${y}" x2="${width - 16}" y2="${y}" stroke="#e3dcc8" stroke-width="1"/>`;
    grid += `<text x="${padLeft - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#6b7263">$${(value / 1000).toFixed(0)}k</text>`;
  }

  let bars = '';
  months.forEach((m, i) => {
    const gx = padLeft + i * groupW;
    const cx = gx + groupW / 2;
    const incomeH = plotH * (m.income / niceMax);
    const spendH = plotH * (m.spending / niceMax);
    bars += `<rect x="${(cx - barW - 4).toFixed(1)}" y="${yFor(m.income).toFixed(1)}" width="${barW}" height="${incomeH.toFixed(1)}" rx="4" fill="#2e7d4f"><title>${m.label} income $${m.income.toFixed(2)}</title></rect>`;
    bars += `<rect x="${(cx + 4).toFixed(1)}" y="${yFor(m.spending).toFixed(1)}" width="${barW}" height="${spendH.toFixed(1)}" rx="4" fill="#e8a33d"><title>${m.label} spending $${m.spending.toFixed(2)}</title></rect>`;
    bars += `<text x="${cx}" y="${height - 10}" text-anchor="middle" font-size="12" font-weight="700" fill="#22301f">${m.label}</text>`;
    bars += `<text x="${cx}" y="${yFor(m.income) - 5}" text-anchor="middle" font-size="11" fill="#2e7d4f">$${Math.round(m.income).toLocaleString('en-US')}</text>`;
  });

  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Monthly income versus spending bar chart" style="max-width:${width}px">
    ${grid}${bars}
  </svg>`;
}

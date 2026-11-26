# Maplewood Budget

![Competition](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)
![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ovokai/household-budget-site/rank.svg)
![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ovokai/household-budget-site/reward.svg)

Entry for [Make the best household budget site](https://make.fun/c/best-household-budget-site-20261126-1457).

## What it is

Maplewood Budget is a household budget planner for a fictional family of four — Daniel, Priya, Maya (11) and Leo (8). It runs entirely from static files in `app/`, with no network requests, and works on desktop and on a phone.

- **Dashboard** — November income, spending, balance and savings rate, a hand-drawn SVG donut of spending by category, an income-vs-spending bar chart for September–November, budget progress and bills still to pay.
- **Transactions** — filter by month or category, add new income or spending, delete entries. Everything is stored in `localStorage` and survives a refresh.
- **Budgets** — a monthly limit per spending category with a live progress bar; over-budget categories are flagged in red, and limits are editable.
- **Savings Goals** — emergency fund, family vacation, a replacement car and a kitchen refresh, each with a progress bar, an estimated finish date and a form to log a deposit or start a new goal.
- **Bills** — the month's fixed bills with due dates, autopay notes, a mark-as-paid button and a form to add a bill.

## Screenshots

Four screenshots of the site running locally, in `screenshots/`: the dashboard, the transactions page, the savings goals page, and the dashboard at phone size (390×844).

## Run it

```sh
node serve.ts          # serves app/ on http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts`.

## License

MIT — see [LICENSE](LICENSE).

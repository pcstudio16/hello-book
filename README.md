# HelloBooks – School Finance Dashboard

A modern SaaS-style frontend prototype showing how HelloBooks AI accounting MVP can be customized for school financial management.

## Tech Stack

- HTML
- CSS
- Vanilla JavaScript
- No backend, no external APIs

## Features

- Premium fintech-style dashboard UI (dark sidebar + light workspace)
- Sidebar navigation: Dashboard, Students, Fees, Expenses, Reports, AI Insights, Settings
- Analytics cards with animated entry
- Rule-based charts:
  - Monthly Fee Collection Chart
  - Expense Distribution Chart
- Data tables:
  - Pending Fee Students
  - Recent Payments
  - Recent Expenses
- Student management table with search + sortable columns
- Automatic fee status badges: Paid / Pending / Overdue
- AI Fee Risk Prediction (rule-based):
  - Overdue > 30 days → High Risk
  - Overdue 15–30 days → Medium Risk
  - Overdue < 15 days → Low Risk
- Smart Fee Reminder button with popup notification
- Expense management form with instant updates
- Smart Accounting Input parser (AI simulation):
  - Example: `Add electricity expense 8000`
  - Detects category + amount and inserts expense row
- AI Financial Report Generator:
  - Total Fees Collected
  - Total Pending Fees
  - Total Expenses
  - Net Balance
- School Financial Health Score (0–100) with color indicator

## Dummy Data Included

- 180 students
- Simulated fee payments
- Simulated expense records (including staff salaries and operational categories)

## Run

Open `index.html` directly in your browser.

Or use VS Code Live Server if installed.

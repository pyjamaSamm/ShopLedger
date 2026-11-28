# Repository Guidelines

## Project Structure & Module Organization

This is a small Node.js/Express POS application. `server.js` configures the app and mounts the API routers in `routes/`. Business logic lives in `lib/` (pricing, tax, coupons, inventory, orders, ledger, invoices, reports, dates, and JSON storage). The browser interface is in `public/` (`index.html`, `js/app.js`, `css/style.css`). `config.js` contains shop, tax, inventory, and coupon settings. `data/db.json` is the app’s local data store; `docs/architecture.svg` diagrams the main modules and order flow. There is currently no test directory.

## Build, Test, and Development Commands

- `npm install` installs dependencies from `package.json` / `package-lock.json`.
- `npm start` runs `node server.js`; by default the app listens on port 3000. Set `PORT` to change it.
- `npm test` is a placeholder that exits with “Error: no test specified”; no test suite is configured.

Do not treat `npm test` as verification until a real test script is added. For local development, use a disposable copy of `data/db.json` when exercising write operations.

## Coding Style & Naming Conventions

Match the existing CommonJS and ES5 style: `var`, `require()`, `module.exports` / `exports`, and named functions. Use two-space indentation, semicolons, single-quoted strings, and camelCase for variables and functions. Keep HTTP handling in route modules and reusable business rules in `lib/`. Preserve existing JSON field names and response shapes unless a change intentionally migrates stored records and callers. No formatter or linter is configured.

## Testing Guidelines

There is no framework, coverage target, or test naming convention yet. When adding tests, introduce an explicit test runner and package script; cover pricing/tax rounding, coupon validation, stock boundaries, Khata balance changes, order cancellation, and invoice reconciliation. Keep tests isolated from the checked-in `data/db.json`.

## Commit & Pull Request Guidelines

Recent commits use short, lowercase, descriptive summaries (for example, `support hsn gst slabs and coupon maxDiscount caps`). Follow that style and describe the user-visible or domain change. Pull requests should explain behavior changes, note data/config implications, include manual verification steps, and attach screenshots for browser UI changes. Link a related issue when one exists.

## Security & Data Handling

Do not commit real customer data, credentials, or production database contents. `config.js` currently includes an admin key and shop details; move secrets to environment configuration before production use. Treat writes to `data/db.json` as persistent application data and avoid destructive edits.

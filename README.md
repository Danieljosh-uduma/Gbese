# Gbese

Gbese ("debt" in Yoruba) is a peer-to-peer debt transfer app. **Beneficiaries** list a loan or bill they owe and add an incentive: Gbese coins, a cash bonus or a percentage return. **Benefactors** take those debts on and earn the incentive.

This repo is the web frontend: React 19, TypeScript and Vite.

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000. The app starts in **demo mode** with a built-in mock API, so you don't need a backend.

## Testing with the mock API

The mock API runs in your browser. It intercepts every request to the API and answers it from data stored in `localStorage`, so accounts, balances and transactions persist across reloads.

### Demo accounts

| Account | Email | Password | What you'll see |
| --- | --- | --- | --- |
| Beneficiary | `ada@gbese.test` | `123456` | ₦18,500 balance, one listed debt, mixed transactions |
| Benefactor | `tunde@gbese.test` | `123456` | ₦245,000 balance, investment stats, payment history |

The login page has buttons that fill these in for you.

### Signing up

You can also create a new account. Use any phone number with 10 or more digits. The verification code is always **`12345`**.

### What works end to end

| Flow | Where | Notes |
| --- | --- | --- |
| Sign up and log in | `/auth/signup`, `/auth/login` | Wrong passwords and wrong codes show errors |
| Transfer a debt | Dashboard, then **Transfer a debt** | All 4 steps, including the file upload. The debt appears on the dashboard and in Transactions |
| Send money | **Send money** | Send between the two demo accounts. Balances update on both sides |
| Add money | **Fund account** | Credits the balance instantly. The real API opens a checkout page instead |
| Transactions | **Transactions** | Filter by type, status, date or search text. Click a row for details |
| Marketplace and profiles | **Marketplace** | Search and sort benefactors, then open a profile |
| Identity verification | **Verify identity** | BVN, address and review. Saved on this device only |

### Resetting demo data

In the browser console, run:

```js
gbeseMock.reset()
```

This restores the seed accounts and reloads the page. You can also clear the site's local storage.

### Using the real API

Turn the mock off with an environment variable:

```bash
cp .env.example .env.local
# then set VITE_USE_MOCK=false in .env.local
```

The app then calls `https://gbese.onrender.com/api`, which is set in [src/services/Auth.ts](src/services/Auth.ts).

> The mock is **on by default in production builds as well**, so a Vercel preview works for testers. Set `VITE_USE_MOCK=false` in your Vercel project settings when you deploy against the real backend.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server on port 3000 |
| `npm run build` | Type-checks and builds to `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Runs ESLint |

## Project layout

```
src/
  mock/            In-browser mock API (db.ts holds seed data, server.ts holds the routes)
  services/        API calls; request.ts handles auth headers and error messages
  hooks/           useAuth, useType (role + base URL), useAccount (balance and transactions)
  components/
    layout/        AppShell (sidebar + header), BalanceCard, TxList, QuickActions
    auth/          AuthProvider, AuthLayout (two-column sign-in screens)
    Kyc/           Shared parts of the identity-verification flow
  pages/           One folder per screen
  router/          Route tree. Beneficiaries live under /dashboard/v1, benefactors under /dashboard/v2
  index.css        Design tokens and shared component styles
```

## Design system

All shared styles live in [src/index.css](src/index.css) as `g-` prefixed classes: `g-btn`, `g-field`, `g-slip`, `g-modal`, `g-chip`, `g-table` and others. Page styles only add layout on top of these.

- **Colours** come from the original brand palette, and each one has a single job:
  - purple `#5D3FD3` for actions and brand
  - teal `#008080` for money coming in or settled
  - gold `#FFD700` only for Gbese coins and incentives
  - red `#DB0000` for amounts owed and errors

  Other tints are mixed from these with `color-mix()`.
- **Type**: Bricolage Grotesque (loaded from Google Fonts) for headings and money figures, Lato (bundled) for everything else.
- **The IOU slip** (`g-slip`) is the signature element. Debts and balances are drawn as slips with a perforated tear-off stub that holds the incentive or a secondary figure. Use it only for money: don't put people or settings on a slip.

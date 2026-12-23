# Kalaah Studio - Frontend

React 18 single-page application for the Kalaah Studio storefront and admin console, built with Vite and deployed to Vercel.

## Quick Start

```bash
cd frontend
npm install
cp .env.example .env     # Point VITE_API_URL at your backend
npm run dev              # http://localhost:5173
```

### Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Produce production bundle in `dist/` |
| `npm run preview` | Preview production bundle locally |
| `npm run lint` / `npm run lint:fix` | ESLint checks |
| `npm run format` / `npm run format:check` | Prettier formatting |

## Project Layout

```text
frontend/
├── public/
│   ├── robots.txt       # Crawler directives
│   └── sitemap.xml      # Public URL index
├── src/
│   ├── components/      # Navbar, Footer, ProductCard, CartDrawer, etc.
│   ├── context/         # AuthContext, CartContext, WishlistContext
│   ├── lib/             # api.js (Axios client), supabase.js
│   ├── pages/           # Storefront pages
│   │   └── admin/       # Admin dashboard and management pages
│   ├── App.jsx          # Route definitions and guards
│   └── main.jsx         # Application entry
├── .env.example
├── index.html           # Document shell, fonts, Razorpay checkout script
└── vercel.json          # Build config, headers, and rewrites
```

## Environment Variables

Copy `.env.example` to `.env` for local development. Only `VITE_*` variables are exposed to the browser - never place server secrets in them.

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Backend base URL (`http://localhost:5001/api` locally; `https://api.kalaahstudio.com/api` in production) |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase public anon key |
| `VITE_RAZORPAY_KEY_ID` | Optional override for the Razorpay checkout key; falls back to `/payments/config` |

## Checkout Flow (`src/pages/Checkout.jsx`)

1. **Address step**: collects and validates shipping details.
2. **Payment step**: loads enabled methods from `GET /api/payments/config` and presents COD, UPI, Razorpay, and Card.
3. **Create order**: `POST /api/orders` with `{ address, paymentMethod }`.
   - For COD, the order is confirmed on the server and the user is taken to the success page.
   - For online methods, the response supplies the Razorpay order ID, amount, currency, and key ID.
4. **Pay**: Razorpay Checkout opens with an optional method hint (`upi` or `card`). On success, `POST /api/orders/:id/pay` verifies the signature; on failure or dismissal, an actionable error is shown so the user can retry.
5. **Finalize**: the backend clears the cart and confirms the order after payment; the UI navigates to the order success page.

The cart is cleared locally only after the server confirms COD placement or online payment verification.

## State & Data Flow

- **AuthContext** - Supabase session, JWT storage, user profile, and admin role checks
- **CartContext** - cart items, coupon state, totals, and guest-to-account cart merge
- **WishlistContext** - saved products
- **lib/api.js** - Axios instance using `VITE_API_URL` and attaching the auth token

## Deployment on Vercel

`vercel.json` defines:

- Vite build command (`npm run build`) and `dist` output directory
- `VITE_API_URL=https://api.kalaahstudio.com/api`
- Security headers: Content-Security-Policy (allowlisting Razorpay, Supabase, Google Fonts, and image hosts), HSTS, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`
- Immutable long-term caching for fingerprinted `/assets/*`
- SPA rewrite to `/index.html` for client-side routes, with real `robots.txt` and `sitemap.xml` in `public/`

When deploying to a custom domain, verify the CSP allowlist in the browser console and keep `VITE_API_URL`, `FRONTEND_URL`, and Supabase redirect URLs consistent.

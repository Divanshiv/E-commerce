# Kalaah Studio

A full-stack, mobile-first e-commerce platform built for the Indian fashion market. It provides a complete buyer shopping experience, a unified checkout with four payment methods, and an admin console for catalog, inventory, order, and store configuration management.

## Live Deployment

| Surface | URL |
| --- | --- |
| Storefront | https://www.kalaahstudio.com |
| API | https://api.kalaahstudio.com/api |

> Production deployments are triggered from `main` by GitHub Actions. Changes on a feature or hardening branch are isolated until reviewed and merged.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 5, React Router, Axios, Lucide icons, custom CSS |
| Backend | Node.js, Express 4, Helmet, express-rate-limit, Morgan |
| Database | MongoDB Atlas with Mongoose |
| Authentication | Supabase Auth (JWT verification) |
| Payments | Razorpay (UPI, cards, wallets, netbanking) + Cash on Delivery |
| Media | Cloudinary |
| Hosting / CI | Vercel, GitHub Actions |

## Key Capabilities

### Storefront
- Product catalog with category, brand, size, price, and keyword filtering plus sorting
- Product detail pages with image gallery, size selection, and stock visibility
- Persistent shopping cart with coupon application and guest-to-account cart merge
- Wishlist, saved addresses, order history, and order tracking
- Responsive layout designed for mobile-first shopping

### Checkout & Payments
Four selectable methods, configured in the admin panel:

| Method | Behaviour |
| --- | --- |
| **COD** | Order created and confirmed immediately; stock reserved and cart cleared on confirmation |
| **UPI** | Razorpay Checkout opened with UPI as the preferred method |
| **Razorpay** | Razorpay Checkout with all enabled methods |
| **Card** | Razorpay Checkout opened with card as the preferred method |

All online methods share the same create-order-first lifecycle described below.

### Admin Console
- Sales dashboard: revenue, orders, customers, low-stock alerts, recent activity
- Product, brand, and category management with image upload and bulk stock updates
- Order management: status transitions, tracking entries, and notifications
- Customer, coupon, shipment, and payment configuration management

## Repository Structure

```text
E-commerce/
├── backend/
│   ├── src/
│   │   ├── config/          # Supabase, Cloudinary, Razorpay clients
│   │   ├── controllers/     # HTTP request handlers
│   │   ├── middleware/      # Auth, admin guard, error handler
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # Express routers
│   │   └── services/        # Shared checkout & payment domain logic
│   ├── .env.example         # Backend environment template
│   ├── create-admin.js      # Promote a user to admin
│   ├── seed.js              # Local sample data seeder
│   └── server.js            # Application entry point
├── frontend/
│   ├── public/              # Static assets, robots.txt, sitemap.xml
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # Auth, Cart, Wishlist contexts
│   │   ├── lib/             # API client and Supabase client
│   │   ├── pages/           # Storefront and admin pages
│   │   ├── App.jsx          # Routing
│   │   └── main.jsx         # Vite entry
│   ├── .env.example         # Frontend environment template
│   ├── index.html
│   └── vercel.json          # Vercel build, headers, and rewrites
├── .github/workflows/       # CI checks and Vercel deployment
├── README.md                # Project overview
├── SPEC.md                  # Detailed technical specification
└── homepage-snapshot.md     # Reference design snapshot
```

## Checkout & Payment Lifecycle

```text
Cart -> Step 1: POST /api/orders -> Step 2: Pay for that order
                |                          |
                |                          +-- COD: confirmed immediately
                |                          +-- Online: Razorpay Checkout
                |                                 +-- POST /api/orders/:id/pay
                |                                 +-- Razorpay webhook (backup confirmation)
                v
     finalizePaidOrder() - idempotent
     +-- payment.status = 'paid', status = 'confirmed'
     +-- atomic stock reservation (with rollback)
     +-- coupon usage increment
     +-- cart cleared
     +-- admin notification
```

Key properties:

- **Server-authoritative totals**: prices, discounts, and shipping are recalculated from the database; the client never supplies order amounts.
- **No side effects before payment**: for online methods, order creation does not clear the cart, decrement stock, or fire notifications.
- **Cryptographic verification**: Razorpay callbacks and webhooks are verified with HMAC-SHA256 using `timingSafeEqual`. The webhook fails closed when `RAZORPAY_WEBHOOK_SECRET` is missing and validates the signature against the raw request body.
- **Idempotent completion**: browser verification and webhook events can arrive in any order or more than once; stock, coupons, and cart are finalized exactly once per order.
- **Oversell protection**: stock is reserved with a conditional database update and rolled back on partial failure. A paid order that cannot be fulfilled is flagged `refund_pending`.

## Getting Started

### Prerequisites

- Node.js 20 (CI target; 18+ supported locally)
- MongoDB Atlas cluster or local MongoDB instance
- Supabase project for authentication
- Razorpay account for online payments
- Cloudinary account for image uploads

### Local Setup

```bash
# 1. Clone and enter the repository
git clone https://github.com/Divanshiv/E-commerce.git
cd E-commerce

# 2. Configure and start the API
cd backend
npm install
cp .env.example .env          # Fill in real credentials
npm run seed                  # Optional: load local sample catalog
npm run create-admin          # Optional: grant admin role to your user
npm run dev                   # http://localhost:5001

# 3. Configure and start the web app (new terminal)
cd frontend
npm install
cp .env.example .env
npm run dev                   # http://localhost:5173
```

## Environment Configuration

Never commit `.env` files. Copy the templates and supply secrets through local files or hosting provider environment settings.

### Backend (`backend/.env`)

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP port (default `5000`) |
| `MONGODB_URI` | MongoDB connection string |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase public anon key |
| `SUPABASE_SERVICE_KEY` | Supabase service-role key (server only) |
| `RAZORPAY_KEY_ID` | Razorpay key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay key secret (order creation and HMAC verification) |
| `RAZORPAY_WEBHOOK_SECRET` | **Required in production** for webhook signature verification |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `FRONTEND_URL` | Allowed CORS origin |
| `NODE_ENV` | Set to `production` to suppress internal 500 error messages |
| `ENABLE_AUTO_SEED` | Set to `true` only for local boot seeding; keep unset/`false` in production |

### Frontend (`frontend/.env`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API base URL, e.g. `http://localhost:5001/api` locally or `https://api.kalaahstudio.com/api` in production |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase public anon key |
| `VITE_RAZORPAY_KEY_ID` | Optional override for the Razorpay checkout key |

## API Overview

All routes are prefixed with `/api`. See `SPEC.md` for the full endpoint catalogue and data schemas.

### Public

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/products` | Catalog with filters, search, and pagination |
| GET | `/products/featured` | Featured products |
| GET | `/products/categories` | Category list |
| GET | `/products/slug/:slug` | Product details |
| GET | `/brands` | Brand list |
| GET | `/coupons` | Public coupon list |
| GET | `/payments/config` | Enabled payment methods and Razorpay key ID |
| GET | `/health` | Minimal DB-backed health status |

### Authenticated (JWT required)

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/orders` | **Step 1** - create order from cart (COD, UPI, Razorpay, Card) |
| POST | `/orders/:id/pay` | **Step 2** - verify and finalize an online order |
| GET | `/orders` / `/orders/:id` | Order history and details |
| GET | `/orders/:id/tracking` | Order tracking |
| GET / POST / PUT / DELETE | `/cart` | Cart and coupon management |
| GET / POST / DELETE | `/wishlist` | Wishlist management |
| PUT | `/user/profile` | Update profile and addresses |

### Webhook & Compatibility

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/payments/razorpay/webhook` | Razorpay webhook (raw-body HMAC verified) |
| POST | `/payments/razorpay/order` | Compatibility alias for step 1 (Razorpay) |
| POST | `/payments/razorpay/verify` | Compatibility alias for step 2 |
| POST | `/payments/google-pay/order` | Compatibility alias for step 1 (UPI) |
| POST | `/payments/cod` | Compatibility alias for step 1 (COD) |

### Admin (JWT + admin role)

`GET /admin/dashboard/stats`, product/brand/category CRUD, inventory bulk updates, order status and tracking, customers, coupons, notifications, shipment config, and `GET/PUT /admin/payment-config`.

## Security & Production Controls

- Helmet security headers, strict CORS origin, and `trust proxy` for accurate rate limiting behind Vercel
- Scoped rate limits for general API traffic, authentication, and checkout endpoints
- Raw-body HMAC verification for Razorpay webhooks; fail-closed if the webhook secret is unset
- Constant-time HMAC comparison for browser payment verification, bound to the authenticated order owner
- Idempotent paid-order finalization and conditional stock reservation
- Short CDN caching for public catalog GETs; immutable caching for versioned frontend assets
- Minimal `/api/health` response and suppressed internal error messages in production
- CSP and security headers configured in `frontend/vercel.json`, plus static `robots.txt` and `sitemap.xml`

### Production Launch Checklist

1. Provide `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `NODE_ENV=production`, and `FRONTEND_URL` in the backend environment.
2. Register `https://api.kalaahstudio.com/api/payments/razorpay/webhook` in the Razorpay dashboard and subscribe to `payment.captured`, `payment.failed`, and `order.paid`.
3. Keep `ENABLE_AUTO_SEED` unset or `false` in production and use `npm run seed` explicitly for local setup.
4. Enable the required methods in **Admin -> Settings** and verify the Razorpay key ID matches the live Razorpay account.
5. Confirm no secrets are committed to git; rotate any credentials that were ever pushed.

## Deployment & CI/CD

GitHub Actions (`.github/workflows/ci-cd.yml`) runs backend/frontend lint, formatting, frontend build, and dependency audit on pull requests and pushes to `main`. On pushes to `main`, passing checks deploy both workspaces to Vercel using repository secrets (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_FRONTEND_PROJECT_ID`, `VERCEL_BACKEND_PROJECT_ID`). A weekly security workflow (`security.yml`) runs `npm audit`.

## Code Quality

```bash
# Backend (no build step; npm start runs server.js directly)
cd backend && npm run lint && npm run format:check && node --check server.js

# Frontend
cd frontend && npm run lint && npm run format:check && npm run build
```

## Documentation

- `README.md` - overview, setup, architecture, and deployment
- `backend/README.md` - API, environment variables, and checkout service details
- `frontend/README.md` - frontend setup, state, and Vercel configuration
- `SPEC.md` - original technical specification and data schemas

---

Built by **Divanshiv**

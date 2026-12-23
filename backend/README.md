# Kalaah Studio - Backend API

Node.js / Express REST API for the Kalaah Studio e-commerce platform. Handles authentication verification, catalog and inventory, cart and coupons, orders, Razorpay payments, notifications, and the admin console API.

## Quick Start

```bash
cd backend
npm install
cp .env.example .env     # Configure credentials
npm run seed             # Optional: load local sample data
npm run create-admin     # Optional: grant admin role to a user
npm run dev              # nodemon on PORT (default 5000)
```

### Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start development server with nodemon |
| `npm start` | Start production server |
| `npm run seed` | Populate local sample catalog, brands, and coupons |
| `npm run create-admin` | Assign admin role to a user |
| `npm run lint` / `npm run lint:fix` | ESLint checks |
| `npm run format` / `npm run format:check` | Prettier formatting |

## Project Layout

```text
backend/
├── src/
│   ├── config/         # razorpay.js, supabase.js, cloudinary.js
│   ├── controllers/    # auth, product, cart, order, payment, admin, ...
│   ├── middleware/     # auth.js (verifyToken, requireAuth, requireAdmin), errorHandler.js
│   ├── models/         # User, Product, Brand, Cart, Order, Coupon, PaymentConfig, ...
│   ├── routes/         # Express routers mounted under /api
│   └── services/       # checkout.js - shared order & payment domain logic
├── .env.example
├── create-admin.js
├── seed.js
└── server.js
```

## Environment Variables

Copy `.env.example` to `.env`. Treat all credentials as secret; never commit the populated file.

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `SUPABASE_URL` | Yes | Supabase project URL for JWT verification |
| `SUPABASE_ANON_KEY` | Yes | Supabase anon key |
| `SUPABASE_SERVICE_KEY` | Yes | Service-role key for admin auth operations |
| `RAZORPAY_KEY_ID` | Online payments | Razorpay key ID |
| `RAZORPAY_KEY_SECRET` | Online payments | Razorpay key secret for order creation and HMAC verification |
| `RAZORPAY_WEBHOOK_SECRET` | **Production** | Secret used to verify `x-razorpay-signature`; webhooks return 500 if unset |
| `CLOUDINARY_CLOUD_NAME` | Image uploads | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Image uploads | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Image uploads | Cloudinary API secret |
| `FRONTEND_URL` | Yes | Exact allowed CORS origin (e.g. `https://www.kalaahstudio.com`) |
| `PORT` | No | Listening port, default `5000` |
| `NODE_ENV` | Production | `production` suppresses internal 500 error details |
| `ENABLE_AUTO_SEED` | No | `true` enables boot-time seeding locally; leave unset/`false` in production |

## API Modules

All routers are mounted in `server.js` under `/api`.

| Prefix | Access | Responsibilities |
| --- | --- | --- |
| `/auth` | Public + JWT | Signup, login, logout, current user, Google callback |
| `/products` | Public | Catalog, featured, categories, slug lookup, search suggestions |
| `/brands`, `/categories`, `/coupons` | Public | Catalog metadata |
| `/cart` | Public (guest) + JWT | Guest cart, cart items, coupon apply/remove |
| `/wishlist` | JWT | Saved products |
| `/user` | JWT | Profile and addresses |
| `/orders` | JWT | Create order, pay for order, order list/details, tracking |
| `/payments` | Public + JWT | Public payment config, Razorpay webhook, compatibility checkout aliases |
| `/admin` | JWT + admin | Dashboard, catalog, inventory, orders, customers, coupons, notifications, shipment, payment config |
| `/health` | Public | Minimal DB health status (200 healthy / 503 degraded) |

## Checkout Service (`src/services/checkout.js`)

The order and payment logic is centralized so the primary routes and compatibility aliases behave identically.

**Step 1 - `POST /api/orders`** (`buildOrderForMethod`)
1. Validates the requested method against `PaymentConfig.allowedMethods` and `codEnabled`.
2. Loads the user's cart and validates stock for every size.
3. Computes subtotal, discount, shipping, and total on the server.
4. Creates a `pending` order. Online methods call Razorpay order creation and return `razorpayOrderId`, `amount`, `currency`, and `keyId`.
5. COD calls `finalizePaidOrder()` immediately; online methods leave cart, stock, and notifications untouched until payment is confirmed.

**Step 2 - `POST /api/orders/:id/pay`** (`confirmOnlineOrder`)
1. Verifies the order belongs to `req.user` and that `razorpay_order_id` matches the order's Razorpay order ID.
2. Verifies the HMAC signature over `razorpay_order_id|razorpay_payment_id` using `RAZORPAY_KEY_SECRET` and `timingSafeEqual`.
3. Calls the idempotent `finalizePaidOrder()`.

**Webhook - `POST /api/payments/razorpay/webhook`** (`handleWebhook`)
- Computes HMAC-SHA256 over `req.rawBody` with `RAZORPAY_WEBHOOK_SECRET` and compares with `x-razorpay-signature` in constant time.
- Handles `payment.captured`, `payment.failed`, and `order.paid`; returns 500 on processing errors so Razorpay retries.
- Calls the same `finalizePaidOrder()`, making browser verification and webhook delivery safe in any order.

**Idempotent finalization - `finalizePaidOrder()`**
- Atomically claims the order with `payment.status: { $ne: 'paid' }` so concurrent callbacks cannot double-process it.
- Reserves stock with a conditional update (`sizes.stock >= quantity`) and rolls back on partial failure; paid orders with insufficient stock are marked `refund_pending`.
- Increments coupon usage, clears the cart, and creates the admin "new order" notification.

Supported methods: `cod`, `upi`, `razorpay`, `card`. Legacy `PaymentConfig` method keys (`google_pay`, `phonepe`, `paytm_wallet`) are normalized to `upi` for existing databases.

## Security Controls in `server.js`

- `helmet()` and single-origin `cors()` with credentials
- `trust proxy = 1` for accurate client IP detection behind Vercel
- Global API limiter (1000 / 15 min), auth limiter (30 / 15 min), checkout limiter (60 / 15 min)
- `express.json` limited to `1mb` with `verify` capturing `req.rawBody` for webhook signature checks
- Short public cache (`s-maxage=60, stale-while-revalidate=300`) on catalog GETs; sensitive routes remain uncached
- Production error responses hide internal 500 error messages

## Deployment Notes

1. Configure all required environment variables in the hosting platform, including `RAZORPAY_WEBHOOK_SECRET`, `NODE_ENV=production`, and the exact `FRONTEND_URL`.
2. Register the webhook endpoint `https://api.kalaahstudio.com/api/payments/razorpay/webhook` in Razorpay and enable `payment.captured`, `payment.failed`, and `order.paid`.
3. Leave `ENABLE_AUTO_SEED` disabled; use `npm run seed` explicitly when initializing a new database.
4. Run `npm run lint`, `npm run format:check`, and `node --check server.js` before merging.

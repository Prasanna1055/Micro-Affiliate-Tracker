# Micro-Affiliate Tracker

A lightweight, self-hosted affiliate tracking system designed for small to medium local e-commerce businesses.

Built with **Next.js (App Router)**, **Tailwind CSS**, **Node.js (Express Microservices)**, and **PostgreSQL (Prisma ORM)**.

---

## 🚀 Microservice Architecture

The backend is structured into three specialized Express.js microservices:

1. **Auth Service (Port 4000)**: Handles user registration (Admin / Affiliate), login, JWT authentication, user role management, and link creation CRUD.
2. **Tracking Service (Port 4001)**: High-speed, zero-latency endpoint (`/r/:slug`) solely responsible for intercepting tracking links, dropping HTTP-only tracking cookies (`maff_track`), issuing 302 redirects, and asynchronously logging clicks to PostgreSQL.
3. **Analytics Service (Port 4002)**: Aggregates dashboard analytics for store owners and affiliates, receives purchase conversion webhooks, serves the embeddable JavaScript tracking pixel (`/api/conversions/pixel.js`), and manages payout batches.
4. **Frontend Dashboard (Port 3000)**: Modern Next.js App Router interface styled with Tailwind CSS, glassmorphism UI, and role-based views for Store Admins and Affiliate Partners.

---

## 🛠️ Tech Stack & Prerequisites

* **Node.js**: v18.0+
* **PostgreSQL**: Local or Cloud PostgreSQL instance (e.g. Supabase, Neon, or local Postgres)
* **ORM**: Prisma v5
* **Frontend**: Next.js 14, Tailwind CSS, Lucide React Icons

---

## 📁 Directory Structure

```
Micor_Affiliator/
├── prisma/
│   ├── schema.prisma        # Shared PostgreSQL schema (Users, Links, Clicks, Conversions, Payouts)
│   └── seed.js              # Database seed script for Demo Admin & Affiliate accounts
├── services/
│   ├── auth-service/        # JWT Auth & Link Management (Port 4000)
│   ├── tracking-service/    # High-speed Redirect & Cookie Engine (Port 4001)
│   └── analytics-service/   # Conversion Webhook & Payout Analytics (Port 4002)
├── frontend/                # Next.js App Router Admin & Affiliate Dashboards (Port 3000)
├── package.json             # Root workspace script runner
├── .env                     # Global Environment variables
└── README.md
```

---

## 🔑 Quick Setup & Installation

### 1. Environment Configuration

Ensure your `.env` file in the project root points to your PostgreSQL database:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/microaffiliate?schema=public"
JWT_SECRET="super-secret-jwt-key-change-in-production-2026"

AUTH_PORT=4000
TRACKING_PORT=4001
ANALYTICS_PORT=4002

COOKIE_NAME="maff_track"
COOKIE_MAX_AGE_DAYS=30
FRONTEND_URL="http://localhost:3000"
```

### 2. Install Dependencies

In the root folder, run:

```bash
npm install
cd services/auth-service && npm install
cd ../tracking-service && npm install
cd ../analytics-service && npm install
cd ../../frontend && npm install
```

### 3. Database Migration & Seeding

Sync Prisma schema to PostgreSQL and seed initial demo data:

```bash
# Generate Prisma Client & push schema to database
npm run prisma:generate
npm run prisma:push

# Seed demo Admin & Affiliate accounts
npm run prisma:seed
```

**Pre-configured Seed Accounts:**
- **Store Admin**: `admin@store.com` / `admin123`
- **Affiliate Partner**: `affiliate@example.com` / `affiliate123`
- **Sample Link**: `/r/diwali2026`

---

## 🏃 Running the Application

You can start all microservices and the Next.js frontend concurrently from the root directory:

```bash
npm run dev:all
```

Or start individual services separately:

```bash
npm run dev:auth       # Port 4000
npm run dev:tracking   # Port 4001
npm run dev:analytics  # Port 4002
npm run dev:frontend   # Port 3000
```

---

## 🧪 Testing the End-to-End Flow

1. **Access Dashboard**:
   - Open [http://localhost:3000](http://localhost:3000) in your browser.
   - Click **Sign In** and use the **Quick Demo Login** buttons for **Demo Admin** or **Demo Affiliate**.

2. **Generate a Tracking Link**:
   - Log in as **Demo Affiliate** (`affiliate@example.com`).
   - Create a link with destination URL `http://localhost:3000` and slug `diwali2026`.
   - Your generated tracking link will be: `http://localhost:4001/r/diwali2026`.

3. **Simulate a Click**:
   - Open `http://localhost:4001/r/diwali2026` in your browser.
   - You will be redirected instantly to `http://localhost:3000`, and a `maff_track` HTTP cookie containing a pre-allocated UUID tracking token will be dropped in your browser.
   - A `Click` record is logged asynchronously in Postgres.

4. **Simulate a Purchase Conversion**:
   - Open Developer Tools in browser console, or test via HTTP client (Postman/Curl):
   ```bash
   curl -X POST http://localhost:4002/api/conversions/track \
     -H "Content-Type: application/json" \
     -d '{"trackingToken": "YOUR_TRACKING_COOKIE_TOKEN", "orderId": "ORD-5501", "orderValue": 250.00}'
   ```
   - Alternatively, open the **Conversion Pixel Code** modal in the Admin Dashboard and embed the `<script>` on your checkout thank-you page.

5. **Verify Analytics & Payouts**:
   - Switch to **Store Admin Dashboard** to view total revenue, click-to-conversion rates, top affiliates, and pending payout balances.
   - Navigate to **Payouts** tab to generate a payout batch and mark as **PAID**.

---

## 📄 License
MIT License

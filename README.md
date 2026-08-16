# QuickKart

A quick-commerce grocery delivery web app: browse products by category, search, add to cart, check out, track orders, and manage the catalog from an admin dashboard.

## Stack

- **client/** — React (Vite) + React Router + Tailwind CSS v4 + Axios
- **server/** — Node.js + Express + MongoDB (Mongoose) + JWT auth

## Prerequisites

The backend connects to a **MongoDB Atlas** cluster (no local MongoDB install or Docker needed). `server/.env` already has `MONGO_URI` pointing at the project's Atlas cluster and a generated JWT secret — if you ever need to point it at a different cluster, update `MONGO_URI` there (get the string from Atlas → Connect → Drivers).

## Setup & run

This is a two-app project (`client/` and `server/`), each with its own `package.json` — there's nothing to run from the QuickKart root folder directly except the convenience scripts below. **`npm run dev` only works inside `client/` or `server/`, or from the root using the script described here** — running it from the root without that root `package.json` (or from the wrong folder) is what causes an `ENOENT: no such file or directory, open 'package.json'` error.

**First-time setup** — install dependencies for both apps:

```bash
npm run install:all
```

**Seed the database** (loads the full catalogue — 15 categories, 91 products with real images/prices — plus an admin account):

```bash
npm run seed
```

This creates the admin login `admin@quickkart.com` / `Admin@123`. Safe to re-run any time — it wipes and reloads categories/products, but never touches users or orders.

**Start everything** — API server (http://localhost:5050) and client (http://localhost:5173) together, in one terminal:

```bash
npm run dev
```

Output is labeled `[server]` / `[client]` so you can tell which process logged what. The Vite dev server proxies `/api` requests to `http://localhost:5050`, so just open http://localhost:5173.

<details>
<summary>Running them separately instead</summary>

```bash
cd server && npm run dev
```

```bash
cd client && npm run dev
```

</details>

## Features

- Product catalog with category filter, sub-type filter (tags), and search
- Home page organized like a quick-commerce app: category strip, per-category product rows with "See All", grouped category browsing (Grocery & Kitchen / Snacks & Drinks / Personal Care / Household Essentials), How it Works, Popular Searches
- Cart persisted in localStorage, quantity controls
- Checkout with delivery address → creates an order (cash on delivery)
- JWT-based signup/login, order history for logged-in users
- Admin dashboard (`/admin`, requires an admin account): manage orders' status, products (name, price, image URL, tags, category), and categories (with browse group)
- Product images accept either a real image URL or an emoji fallback (`ProductImage` component); broken image links fall back to a cart emoji automatically

## Project structure

```
server/
  src/
    config/db.js        MongoDB connection
    models/              User, Category, Product, Order
    controllers/          Route handlers
    routes/                Express routers
    middleware/          JWT auth, error handling
    seed.js                Sample data + admin account
client/
  src/
    api/client.js         Axios instance (attaches JWT)
    context/                Auth + Cart React context
    components/          Navbar, ProductCard, route guards
    pages/                  Home, product detail, cart, checkout, orders, admin
```

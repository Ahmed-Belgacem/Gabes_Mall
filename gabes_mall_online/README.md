# Gabes Mall 🛍️

**Gabes Mall** is a full-stack multi-vendor e-commerce and local delivery platform built for the city of Gabès, Tunisia. It brings local restaurants, clothing shops, and electronics stores together in one marketplace, with partner dashboards, a delivery-driver network, live order tracking, and an admin command centre.

> Currency: **Tunisian Dinar (TND / DT)** · Payment method: **Cash on Delivery** · Primary language of the UI: **English** (Tunisian context)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [1. Install dependencies](#1-install-dependencies)
  - [2. Configure environment variables](#2-configure-environment-variables)
  - [3. Run the app](#3-run-the-app)
- [Available Scripts](#available-scripts)
- [Environment Variables](#environment-variables)
- [API Overview](#api-overview)
- [Order & Delivery Lifecycle](#order--delivery-lifecycle)
- [Real-Time Features (Socket.IO)](#real-time-features-socketio)
- [Commission & Revenue Model](#commission--revenue-model)
- [Security Notes](#security-notes)
- [Author](#author)

---

## Overview

Gabes Mall is a **MERN** (MongoDB, Express, React, Node.js) application composed of two independent apps:

| App | Folder | Description | Default URL |
| --- | --- | --- | --- |
| Frontend | `client/` | React single-page application (customer storefront + all dashboards) | http://localhost:3000 |
| Backend | `api/` | Express REST API + Socket.IO server + MongoDB models | http://localhost:5000 |

The platform supports **five user roles**, each with a dedicated experience:

1. **Customer** (`user`) — shops, checks out, tracks orders, chats with the driver.
2. **Partner / Store owner** (`partner`) — manages a store, product catalog, product types, and incoming orders.
3. **Admin** (`admin`) — approves accounts, manages categories and users, monitors revenue.
4. **Delivery driver** (`delivery`) — accepts deliveries, shares live GPS location, updates order status.
5. **Delivery company** (`delivery_company`) — approves/manages its drivers and tracks deliveries.

---

## Features

### 🛒 Customer storefront

- Animated hero banner with rotating category slides (Food, Electronics, Clothes).
- Category landing pages for **Food**, **Electronics**, and **Clothes**.
- Live search with debounced dropdown results for both **partners** and **products**.
- Partner (company) pages with their catalog, opening hours, social links, and store information.
- Product pages with:
  - **Clothes:** color variants, sizes, per-size stock.
  - **Electronics:** brand, model, RAM, storage, battery, screen size, warranty.
  - **Food:** menu items organized by partner-defined types.
- Shopping cart persisted per user (Redux Toolkit + API).
- Checkout with delivery address, per-store order splitting, delivery fees, and **cash on delivery**.
- Order tracking page with an interactive **Leaflet** map.
- Live **driver GPS tracking** over Socket.IO.
- In-app **chat with the delivery driver** while an order is picked up.
- Customer profile with order history and account details.

### 🏪 Partner dashboard

- Partner registration with company name, category, company types, address, opening hours, social links, and logo upload.
- New partner accounts start as **pending** until an admin approves them.
- Product management (create / edit / delete) with **Cloudinary** image uploads.
- Product type management per store (e.g. *Sandwich*, *Pizza*, *Phones*, *Robes*).
- Incoming order management:
  - Accept or reject the store's portion of a multi-store order.
  - Accept or reject individual items with a rejection reason.
  - Track status: `pending → accepted/rejected`.
- Revenue view after platform commission and delivery-fee splits.
- Real-time notifications for new orders.

### 🛡️ Admin command centre

- Overview dashboard: total users, total orders, platform revenue, pending approvals.
- Approve or reject **partners**, **delivery companies**, and **delivery drivers**.
- Full user management (filter by role/status, delete accounts).
- Category management (create / edit / delete, commission rate per category).
- Global order monitoring.

### 🚚 Delivery driver dashboard

- Driver registration with CIN and vehicle/company assignment.
- Drivers start as **pending** and must be approved by a delivery company.
- Availability status: `available`, `busy`, `offline`.
- Accept available deliveries and manage the full lifecycle:
  `on_the_way → picked_up → delivered`.
- Live GPS location broadcasting to the customer's tracking page.
- Live chat with the customer.
- Earnings view for completed deliveries.

### 🏢 Delivery company dashboard

- Approve / reject / remove drivers belonging to the company.
- Monitor company drivers and their statuses.
- View all orders and delivery progress.
- Track delivery-company revenue share.

### 💬 Real-time communication

- Socket.IO rooms per order (`commandId`).
- Live driver location updates.
- Two-way customer ↔ driver chat.
- Delivery completion events.

---

## Tech Stack

### Frontend (`client/`)

| Technology | Purpose |
| --- | --- |
| **React 18** | UI library |
| **React Router 6** | Client-side routing |
| **Redux Toolkit** | Global state (user, products, cart, orders, categories) |
| **React Redux** | Redux bindings |
| **Axios** | HTTP client |
| **Bootstrap 5** + custom CSS | Layout and styling |
| **Leaflet / React Leaflet** | Maps and order tracking |
| **Leaflet Routing Machine** | Route drawing |
| **Socket.IO Client** | Real-time chat, GPS, and order events |
| **Create React App 5** | Dev server and build tooling |

### Backend (`api/`)

| Technology | Purpose |
| --- | --- |
| **Node.js + Express 4** | REST API |
| **MongoDB + Mongoose 6** | Database and data modeling |
| **Socket.IO 4** | Real-time server |
| **JWT (`jsonwebtoken`) + Passport JWT** | Authentication and protected routes |
| **bcrypt** | Password hashing |
| **express-validator** | Request validation |
| **Multer + Cloudinary** | Product / store image uploads |
| **CORS** | Cross-origin access between :3000 and :5000 |
| **dotenv** | Environment configuration |
| **Nodemon + Concurrently** | Development tooling |

---

## Architecture

```
┌────────────────────────────┐        REST (Axios)        ┌──────────────────────────┐
│  React SPA  (port 3000)    │ ─────────────────────────► │  Express API (port 5000) │
│  Redux Toolkit + Router    │ ◄───────────────────────── │  JWT + Passport          │
│  Leaflet + Bootstrap       │                            │  Mongoose models         │
└─────────────┬──────────────┘                            └────────────┬─────────────┘
              │                                                        │
              │            Socket.IO (WebSocket)                       │
              └────────────────────────────────────────────────────────┘
                                       │
                              ┌────────▼─────────┐
                              │     MongoDB      │
                              │  (Atlas / local) │
                              └──────────────────┘

                              ┌──────────────────┐
                              │    Cloudinary    │  ← product & store images
                              └──────────────────┘
```

- The frontend talks to the API at `http://localhost:5000` by default.
- Some pages read `process.env.REACT_APP_API_URL` (fallback: `http://localhost:5000`), so the API URL can be overridden at build time.
- Socket.IO runs on the **same** HTTP server as Express.

---

## Project Structure

```
gabes-city-master/
├── README.md                  # This file
├── .gitignore                 # Root ignore rules
├── package-lock.json          # Legacy root lockfile
│
├── api/                       # Backend (Express + Socket.IO)
│   ├── server.js              # Entry point: Express, routes, Socket.IO
│   ├── .env                   # Local secrets (NOT committed)
│   ├── .env.example           # Environment template (committed)
│   ├── config/
│   │   ├── db_Connect.js      # Mongoose connection
│   │   └── cloudinary.js      # Cloudinary + Multer storage
│   ├── middleware/
│   │   ├── passport.js        # JWT auth strategy
│   │   └── validator.js       # express-validator rules
│   ├── models/
│   │   ├── User.js            # Users + roles + drivers + partners
│   │   ├── Product.js         # Products, variants, specs
│   │   ├── Command.js         # Orders (multi-store, commissions)
│   │   ├── Category.js        # Product categories
│   │   ├── Type.js            # Per-store product types
│   │   └── Notification.js    # In-app notifications
│   ├── routes/
│   │   ├── user.js            # Auth, profiles, drivers, approvals
│   │   ├── product.js         # Product CRUD
│   │   ├── category.js        # Category CRUD
│   │   ├── type.js            # Product type CRUD
│   │   ├── command.js         # Orders, delivery lifecycle
│   │   └── notification.js    # Notifications
│   ├── standardTypes.js       # Default type presets per category
│   └── new-authentification-master/  # Legacy authentication prototype (unused)
│
└── client/                    # Frontend (React SPA)
    ├── public/                # Static assets (hero and category images)
    ├── src/
    │   ├── index.js           # React entry point + Redux Provider + Router
    │   ├── App.js             # Route table + global chat widget
    │   ├── components/        # Pages and UI components
    │   ├── JS/                # Redux slices (user, product, cart, command, category)
    │   └── Routes/            # Shared route helpers (CompanyRouter)
    └── package.json
```

> `api/new-authentification-master/` is an older standalone authentication prototype kept for reference. The running application uses `api/` directly.

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (tested with Node 24) and **npm**
- **MongoDB** — either:
  - a MongoDB Atlas connection string, or
  - a local MongoDB instance (`mongodb://127.0.0.1:27017/gabes_mall`)
- A **Cloudinary** account (only needed for image uploads)
- Git (for version control)

### 1. Install dependencies

From the project root:

```bash
# Backend
cd api
npm install

# Frontend
cd ../client
npm install
```

Or as a single command from the root:

```bash
npm --prefix api install && npm --prefix client install
```

### 2. Configure environment variables

Copy the template and fill in your own values:

```bash
cd api
cp .env.example .env
```

Example `api/.env`:

```env
PORT=5000
DB_URI=mongodb://127.0.0.1:27017/gabes_mall
SecretOrKey=replace-with-a-long-random-secret
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

> ⚠️ `SecretOrKey` is case-sensitive and must match the name used in the code.
> ⚠️ Never commit your real `.env` file. It is already listed in `.gitignore`.

### 3. Run the app

**Option A — two terminals (recommended for clarity):**

```bash
# Terminal 1 — backend
cd api
npm run back

# Terminal 2 — frontend
cd client
npm start
```

**Option B — both at once:**

```bash
cd api
npm run dev
```

Then open **http://localhost:3000**.

The API runs at **http://localhost:5000**.

---

## Available Scripts

### Backend (`api/`)

| Script | Command | Description |
| --- | --- | --- |
| `npm run back` | `nodemon server.js` | Start the API with auto-reload |
| `npm run client` | `cd .. && cd client && npm start` | Start the React dev server |
| `npm run dev` | `concurrently "npm run back" "npm run client"` | Run backend + frontend together |

### Frontend (`client/`)

| Script | Command | Description |
| --- | --- | --- |
| `npm start` | `react-scripts start` | Development server at http://localhost:3000 |
| `npm run build` | `react-scripts build` | Production build in `client/build` |
| `npm test` | `react-scripts test` | Interactive test runner |
| `npm run eject` | `react-scripts eject` | Eject CRA config (one-way) |

---

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | API port (default `5000`) |
| `DB_URI` | **Yes** | MongoDB connection string (Atlas or local) |
| `SecretOrKey` | **Yes** | Secret used to sign and verify JWTs |
| `CLOUDINARY_CLOUD_NAME` | For uploads | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | For uploads | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | For uploads | Cloudinary API secret |
| `REACT_APP_API_URL` | No (frontend) | Overrides the API base URL used on some pages |

---

## API Overview

Base URL: `http://localhost:5000`

### Authentication & users — `/user`

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/user/register` | Register a customer, partner, driver, or delivery company |
| `POST` | `/user/login` | Log in and receive a JWT |
| `PUT` | `/user/logout/:userId` | Log out |
| `GET` | `/user/current` | Get the current authenticated user |
| `PUT` | `/user/location/:userId` | Update driver location |
| `PUT` | `/user/driver-status/:userId` | Set driver availability |
| `GET` | `/user/partners` | List partner stores |
| `GET` | `/user/category/:categoryName` | Partners by category |
| `GET` | `/user/delivery-companies` | List delivery companies |
| `GET` | `/user/drivers/company/:companyId` | Drivers of a delivery company |
| `GET` | `/user/drivers/pending/:companyId` | Pending driver requests |
| `PUT` | `/user/drivers/approve/:id` | Approve a driver |
| `PUT` | `/user/drivers/reject/:id` | Reject a driver |
| `PUT` | `/user/approve/:id` | Approve a partner / company |
| `PUT` | `/user/:id` | Update a user |
| `DELETE` | `/user/:id` | Delete a user |

### Products — `/product`

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/product/add` | Add a product (multipart, Cloudinary) |
| `GET` | `/product/` | List all products |
| `GET` | `/product/:id` | Get one product |
| `GET` | `/product/company/:companyName` | Products of a company |
| `GET` | `/product/company/:companyName/type/:typeName` | Products by type |
| `PUT` | `/product/:id` | Update a product |
| `DELETE` | `/product/:id` | Delete a product |

### Categories & types — `/category`, `/type`

Full CRUD for categories (`/category`) and per-store product types (`/type`), including `/category/all` and `/type/all` bulk deletes.

### Orders & delivery — `/command` (JWT protected)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/command/add` | Place an order |
| `GET` | `/command/` | List all orders (admin) |
| `GET` | `/command/user/:userId` | Orders of a customer |
| `GET` | `/command/partner/:partnerId` | Orders containing a partner's items |
| `GET` | `/command/delivery` | Available deliveries |
| `GET` | `/command/delivery/mine` | Deliveries assigned to the driver |
| `PUT` | `/command/accept/:commandId/:partnerId` | Partner accepts its order portion |
| `PUT` | `/command/reject/:commandId/:partnerId` | Partner rejects its order portion |
| `PUT` | `/command/ontheway/:commandId` | Driver is on the way |
| `PUT` | `/command/pickup/:commandId` | Driver picked up the order |
| `PUT` | `/command/delivered/:commandId` | Order delivered |
| `DELETE` | `/command/:commandId` | Delete an order |

### Notifications — `/notification`

List, mark as read, mark all as read, and delete notifications (JWT protected).

---

## Order & Delivery Lifecycle

```
Customer places order
        │
        ▼
   ┌─────────┐     partner accepts     ┌──────────┐
   │ pending │ ──────────────────────► │ accepted │
   └────┬────┘                         └────┬─────┘
        │ partner rejects                   │ driver assigned
        ▼                                   ▼
   ┌──────────┐                        ┌───────────┐
   │ rejected │                        │ on_the_way│
   └──────────┘                        └─────┬─────┘
                                             │ driver picks up
                                             ▼
                                       ┌───────────┐
                                       │ picked_up │  ← GPS + chat active
                                       └─────┬─────┘
                                             │ driver delivers
                                             ▼
                                       ┌───────────┐
                                       │ delivered │
                                       └───────────┘
```

A single checkout can contain items from **multiple stores**. Each store gets its own sub-order inside the same `Command` document and can accept or reject its items independently.

---

## Real-Time Features (Socket.IO)

| Event | Direction | Payload | Purpose |
| --- | --- | --- | --- |
| `join:order` | Client → Server | `{ commandId }` | Join the room for one order |
| `driver:location` | Driver → Server → Customer | `{ commandId, lat, lng }` | Live GPS updates |
| `chat:message` | Both directions | `{ commandId, text, from, fromRole, timestamp }` | Customer ↔ driver chat |
| `order:delivered` | Driver → Server → Customer | `{ commandId }` | Notify delivery completion |

---

## Commission & Revenue Model

Each order stores a financial breakdown per store:

- **`commission_rate`** — platform commission percentage (default `3`, configurable per category).
- **`commission_total`** — commission on the store's subtotal.
- **`partner_receives`** — store payout after commission.
- **`delivery_fee`** — delivery fee (default `3 DT`).
- **`platform_delivery_cut`** — platform share of the delivery fee (default `1 DT`).
- **`delivery_company_cut`** — delivery company share (default `2 DT`).
- **`platform_total_revenue`** — commission + platform delivery share.

Totals are aggregated at the order level so the admin dashboard can report platform revenue.

---

## Security Notes

- Passwords are hashed with **bcrypt**; never stored in plain text.
- Protected routes use **JWT** via **Passport JWT** (`Authorization` header).
- `.env` files are ignored by Git. Use `api/.env.example` as the template.
- The Cloudinary and database credentials that were shared with this source archive should be **rotated**, because they may have been exposed. Generate new keys before deploying.
- For production:
  - Use a strong, random `SecretOrKey`.
  - Restrict CORS to your real frontend origin.
  - Store secrets in your hosting provider's environment settings, not in the repo.
  - Serve the React production build (`client/build`) behind a static host or CDN.

---

## Author

**Ahmed Belgacem**

- GitHub: [@Ahmed-Belgacem](https://github.com/Ahmed-Belgacem)
- Repository: [Gabes_Mall](https://github.com/Ahmed-Belgacem/Gabes_Mall)

---

<p align="center">Built with ❤️ for Gabès, Tunisia 🇹🇳</p>

# 🚀 PlanBoard — MERN SaaS Project Management & Stripe Billing Platform

PlanBoard is a modern, full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** SaaS application designed for project management with plan-based usage limits, automated Stripe subscription billing, and real-time administrative analytics.

---

## 📌 Table of Contents
1. [About The Project](#-about-the-project)
2. [How PlanBoard Works](#-how-planboard-works)
3. [MERN Stack Architecture & How Each Part Works](#-mern-stack-architecture--how-each-part-works)
4. [Key Features](#-key-features)
5. [Client / User Usage Guide](#-client--user-usage-guide)
6. [Getting Started & Installation](#-getting-started--installation)
7. [API Endpoint Reference](#-api-endpoint-reference)

---

## 💡 About The Project

PlanBoard solves a fundamental requirement for SaaS businesses: **Monetizing digital features through plan-based limit enforcement.**

The platform offers:
- **Free Starter Plan**: Allows users to manage up to **3 active projects**. When the 4th project is attempted, the application enforces the plan limit and prompts an upgrade.
- **Pro Unlimited Plan (₹499/mo)**: Unlocks **unlimited projects**, priority processing, and billing history.
- **Enterprise Plan (₹1999/mo)**: Provides custom SLA, SSO SAML authentication, and dedicated support.

PlanBoard comes pre-configured with **Stripe Test Mode Integration** as well as a **1-Click Dev Instant Upgrade Simulation** for testing without needing live payment credentials. It also includes an **Automatic In-Memory Storage Fallback (`mockStore`)** so the app runs zero-config even without a local MongoDB database daemon.

---

## ⚙️ How PlanBoard Works

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           PLANBOARD ARCHITECTURE                        │
└─────────────────────────────────────────────────────────────────────────┘
                                     │
      ┌──────────────────────────────┴──────────────────────────────┐
      ▼                                                             ▼
┌──────────────┐                                            ┌──────────────┐
│ React Client │  ──── REST API (Axios + Bearer Token) ───► │ Express Server│
│ (Port 5173)  │ ◄─── JSON Payload / Auth State / Modals ── │ (Port 5000)  │
└──────────────┘                                            └──────┬───────┘
                                                                   │
                                           ┌───────────────────────┴───────────────────────┐
                                           ▼                                               ▼
                                 ┌──────────────────┐                            ┌───────────────────┐
                                 │ MongoDB Database │                            │ In-Memory Fallback│
                                 │ (or Mongoose ODM)│                            │    (mockStore)    │
                                 └──────────────────┘                            └───────────────────┘
```

1. **Authentication**: Users sign up or log in. The backend verifies credentials using `bcryptjs` and signs a JSON Web Token (`JWT`).
2. **State & Token Persistence**: The React frontend stores the JWT token in `localStorage` and automatically attaches `Authorization: Bearer <token>` to all API calls using an Axios request interceptor.
3. **Project Limit Checking**: When a user creates a project (`POST /api/projects`), the `checkProjectLimit` middleware checks the user's active plan. If a Free user has 3 existing projects, the backend returns a `403 Forbidden` response with `limitReached: true`.
4. **Subscription Upgrade**: Clicking "Upgrade to Pro" initiates a Stripe Checkout session via `/api/billing/create-checkout-session` or uses the instant 1-click dev simulation route `/api/billing/dev-simulate-upgrade`.
5. **Stripe Webhooks**: Stripe sends `checkout.session.completed` webhooks to `/api/billing/webhook` (handled with Express raw body parsing), automatically upgrading the user's plan to `pro` and creating a payment invoice record.

---

## 🛠️ MERN Stack Architecture & How Each Part Works

PlanBoard leverages every layer of the MERN stack to deliver a scalable SaaS product:

### 1. **M — MongoDB (Database Layer)**
- **Role**: Document-oriented database for storing persistent application data.
- **How it works**: Uses Mongoose ODM schemas to define document structures:
  - **`User` Schema**: Name, email, hashed password, role (`user` / `admin`), active plan (`free` / `pro`), `stripeCustomerId`, `stripeSubscriptionId`, and `planLimits`.
  - **`Project` Schema**: Title, description, status (`In Progress`, `Completed`, `On Hold`), owner reference (`User._id`), timestamps.
  - **`Payment` Schema**: User reference, amount, currency (`inr`), status (`succeeded`), `stripeInvoiceId`, `stripePaymentIntentId`, plan type.
- **Fail-Safe Fallback**: Includes `mockStore.js`, an in-memory repository store that automatically takes over if MongoDB is offline or unavailable.

### 2. **E — Express.js (Backend Framework)**
- **Role**: Node.js web application framework powering the RESTful API endpoints.
- **How it works**:
  - **Middleware Pipeline**: Handles CORS (`cors`), body parsing (`express.json()`), Stripe raw body verification (`express.raw()`), JWT verification (`authMiddleware.js`), role authorization (`roleMiddleware.js`), and plan limits (`planLimitMiddleware.js`).
  - **Modular Routing**: Splits application logic into dedicated route files (`authRoutes`, `projectRoutes`, `billingRoutes`, `planRoutes`, `adminRoutes`).
  - **Global Error Handler**: Standardizes error formatting for validation, duplicated keys, and internal server exceptions.

### 3. **R — React.js (Frontend Framework)**
- **Role**: Single Page Application (SPA) built with React 19 and Vite 8 for a high-performance, dynamic UI.
- **How it works**:
  - **Context API (`AuthContext.jsx`)**: Provides global authentication state, token persistence, and user profile sync across all components.
  - **Custom Glassmorphic Styling (`index.css`)**: Implements curated HSL color tokens, dark mode gradients, micro-animations, progress meters, and responsive grid systems.
  - **Component Hierarchy**:
    - `Navbar.jsx`: Header with logo, navigation links, user plan badge, and logout.
    - `Dashboard.jsx`: Capacity usage meter, project cards, status filter tabs, search bar, and deletion actions.
    - `AuthModal.jsx`: Login/register forms with 1-click quick demo credential buttons.
    - `ProjectModal.jsx`: Project creation form with real-time plan limit alerts.
    - `BillingModal.jsx`: Pricing plans comparison, Stripe checkout button, dev simulation, and billing invoice history table.
    - `AdminPanel.jsx`: System analytics dashboard showing total users, pro subscriptions, project counts, and revenue.

### 4. **N — Node.js (JavaScript Runtime Environment)**
- **Role**: Executes the backend JavaScript code outside the browser.
- **How it works**: Uses Node's asynchronous event-loop to handle concurrent API requests, hash passwords asynchronously with `bcryptjs`, generate signed tokens using `jsonwebtoken`, and communicate with Stripe APIs via the official `stripe` Node SDK.

---

## ✨ Key Features

- 🛡️ **JWT Authentication & Role Control**: User and Admin role segregation.
- ⚡ **Tiered Project Limits**: Automatic enforcement of max project limits for Free tier users.
- 💳 **Stripe Subscription Billing**: Support for Stripe Checkout sessions and raw body webhook verification.
- 🚀 **1-Click Dev Instant Upgrade**: Test Pro plan upgrades instantly without live Stripe API keys.
- 📊 **Admin Analytics Dashboard**: System metrics overview for users, revenue, project stats, and user directory.
- 🎨 **Modern Dark Glassmorphism UI**: Custom HSL color palettes, glowing cards, progress meters, and animated state transitions.
- 🔄 **Zero-Config Database Fallback**: Auto-switching to `mockStore` when local MongoDB daemon is unavailable.

---

## 👤 Client / User Usage Guide

### 🔑 Quick Demo Login Credentials
For rapid evaluation, 1-click login buttons are available in the Auth Modal:

| Role | Email | Password | Plan Details |
| :--- | :--- | :--- | :--- |
| **Free User** | `user@planboard.com` | `user123` | Free Starter Plan (**3/3 Projects Used**) |
| **Pro User** | `pro@planboard.com` | `pro123` | Pro Unlimited Plan (**Unlimited Projects**) |
| **Admin User** | `admin@planboard.com` | `admin123` | Admin Role (**Full Platform Metrics Control**) |

### 📋 Client Workflow Guide

1. **Sign In / Registration**:
   - Click **"Sign In / Demo Login"** on the Navbar.
   - Use your own credentials or click any of the 1-click Demo buttons (`Free User`, `Pro User`, `Admin`).

2. **Managing Projects**:
   - View your project cards on the **Dashboard**.
   - Use the status filter tabs (**All**, **In Progress**, **Completed**, **On Hold**) or search bar to filter projects.
   - Click **"+ Create New Project"** to add a new task.

3. **Experiencing Plan Limits**:
   - Log in as `user@planboard.com` (Free Starter plan with 2 sample projects).
   - Create a 3rd project (allowed, 3/3 capacity reached).
   - Attempt to create a 4th project — the app presents a high-visibility **Plan Limit Reached** warning banner encouraging an upgrade to Pro.

4. **Upgrading to Pro**:
   - Click **"Upgrade to Pro"** in the banner or open **"Plans & Billing"**.
   - Click **"Upgrade with Stripe"** to test Stripe Checkout, or click **"⚡ 1-Click Dev Instant Upgrade"** for immediate Pro access.
   - Your badge will instantly change to **PRO**, unlocking unlimited project creation.

5. **Viewing Billing History**:
   - Open **"Plans & Billing"** -> Click **"Billing History"** tab to view your past invoices and status.

6. **Admin Access**:
   - Log in as `admin@planboard.com`.
   - Click the **"Admin"** tab in the Navbar to view system-wide revenue, total project counts, plan distribution, and user directory.

---

## 🚀 Getting Started & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) (v9 or higher)
- Optional: Local MongoDB installation (if unavailable, the server automatically uses in-memory `mockStore`)

### 1. Backend Setup (`server/`)
```bash
cd server
npm install
npm run dev
```
*Backend server will start on `http://localhost:5000`*

### 2. Frontend Setup (`client/`)
In a new terminal window:
```bash
cd client
npm install --legacy-peer-deps
npm run dev
```
*Vite development server will start on `http://localhost:5173`*

---

## 📡 API Endpoint Reference

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Backend health status & environment check |
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user & receive JWT token |
| `GET` | `/api/auth/me` | Private | Get authenticated user profile & plan limits |
| `GET` | `/api/projects` | Private | Get all projects belonging to logged-in user |
| `POST` | `/api/projects` | Private (Limit Checked) | Create a new project (Checked by `planLimitMiddleware`) |
| `DELETE`| `/api/projects/:id` | Private | Delete a project by ID |
| `GET` | `/api/plans` | Public | Fetch available subscription plans list |
| `POST` | `/api/billing/create-checkout-session` | Private | Create a Stripe Checkout Session |
| `POST` | `/api/billing/webhook` | Public (Stripe Verified) | Stripe Webhook handler for invoice events |
| `POST` | `/api/billing/cancel-subscription` | Private | Cancel active Pro subscription & revert to Free |
| `GET` | `/api/billing/history` | Private | Retrieve user invoice payment history |
| `POST` | `/api/billing/dev-simulate-upgrade` | Private | Instant 1-click dev plan upgrade simulation |
| `GET` | `/api/admin/users` | Private/Admin | Get list of all registered users |
| `GET` | `/api/admin/stats` | Private/Admin | Get platform revenue & subscription analytics |

---

## 📄 License
This project is licensed under the MIT License.

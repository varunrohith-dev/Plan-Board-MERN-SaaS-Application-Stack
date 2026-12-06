# PlanBoard Backend Implementation Guide (`server/`)

This guide provides the complete **Node.js + Express.js + MongoDB (Mongoose) + MySQL + JWT + RBAC + Stripe** backend to pair with the rewritten `client/` frontend.

## Architecture Overview
- **MongoDB + Mongoose**: Stores application entities (`User`, `Project`).
- **MySQL (`mysql2/promise`)**: Stores immutable financial & compliance records (`payments`, `audit_logs`), configured for Render / managed MySQL (TLS/SSL ready).
- **JWT + RBAC**: Authenticates Bearer tokens and authorizes routes via `requireRole(...)` and `requirePermission(...)` middleware.
- **Stripe Integration**: Supports Stripe Checkout Sessions, raw-body Webhook verification, subscription cancellation, and 1-click Dev Instant Upgrade simulation.

---

## 1. Initialize `server/`
```bash
mkdir server && cd server
npm init -y
npm install express cors dotenv bcryptjs jsonwebtoken mongoose mysql2 stripe
npm install -D nodemon
```

Add `"type": "module"` and scripts to `server/package.json`:
```json
{
  "type": "module",
  "scripts": {
    "dev": "nodemon src/server.js",
    "start": "node src/server.js"
  }
}
```

Create `server/.env`:
```env
PORT=5000
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace_with_strong_secret_key
JWT_EXPIRES_IN=7d

# MongoDB (App Data: Users & Projects)
MONGO_URI=mongodb://127.0.0.1:27017/planboard

# MySQL (Financial & Audit Records - e.g. Render / Aiven / PlanetScale / Local)
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_mysql_password
MYSQL_DATABASE=planboard_audit
MYSQL_SSL=false

# Stripe (leave placeholder to auto-trigger Dev Fallback mode)
STRIPE_SECRET_KEY=sk_test_placeholder
STRIPE_WEBHOOK_SECRET=whsec_placeholder
STRIPE_PRO_PRICE_ID=price_placeholder
```

---

## 2. Database Connections (`src/config/db.js`)

```js
import mongoose from 'mongoose';
import mysql from 'mysql2/promise';

let mysqlPool = null;

export const connectMongo = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected (Users & Projects)');
};

export const initMySQL = async () => {
  mysqlPool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    ssl: process.env.MYSQL_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    waitForConnections: true,
    connectionLimit: 10,
  });

  await mysqlPool.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id VARCHAR(64) NOT NULL,
      user_email VARCHAR(255) NOT NULL,
      plan VARCHAR(32) NOT NULL,
      amount INT NOT NULL,
      currency VARCHAR(10) DEFAULT 'inr',
      status VARCHAR(32) NOT NULL,
      stripe_invoice_id VARCHAR(128) NOT NULL,
      stripe_payment_intent_id VARCHAR(128),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await mysqlPool.query(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      actor_id VARCHAR(64) NOT NULL,
      actor_email VARCHAR(255) NOT NULL,
      action VARCHAR(100) NOT NULL,
      amount INT NULL,
      reference_id VARCHAR(128) NULL,
      metadata JSON NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log('MySQL connected & financial/audit tables ready');
  return mysqlPool;
};

export const getMySQLPool = () => {
  if (!mysqlPool) throw new Error('MySQL pool has not been initialized');
  return mysqlPool;
};
```

---

## 3. Mongoose Models

### `src/models/User.js`
```js
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    plan: { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
    stripeCustomerId: { type: String, default: null },
    stripeSubscriptionId: { type: String, default: null },
    planLimits: {
      maxProjects: { type: Number, default: 3 },
    },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
```

### `src/models/Project.js`
```js
import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['In Progress', 'Completed', 'On Hold'],
      default: 'In Progress',
    },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Project', projectSchema);
```

---

## 4. JWT, RBAC & Plan Limit Middleware

### `src/middleware/auth.js`
```js
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication token missing' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'User no longer exists' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired JWT token' });
  }
};
```

### `src/middleware/rbac.js`
```js
const ROLE_PERMISSIONS = {
  user: ['projects:read', 'projects:create', 'projects:delete', 'billing:read', 'billing:manage'],
  admin: [
    'projects:read',
    'projects:create',
    'projects:delete',
    'billing:read',
    'billing:manage',
    'admin:view_stats',
    'admin:manage_users',
    'admin:view_audit',
  ],
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Forbidden: insufficient role' });
  }
  next();
};

export const requirePermission = (permission) => (req, res, next) => {
  const granted = ROLE_PERMISSIONS[req.user?.role] || [];
  if (!granted.includes(permission)) {
    return res.status(403).json({ success: false, message: `Forbidden: missing ${permission}` });
  }
  next();
};
```

### `src/middleware/planLimit.js`
```js
import Project from '../models/Project.js';

export const checkProjectLimit = async (req, res, next) => {
  if (req.user.plan === 'pro' || req.user.plan === 'enterprise') {
    return next();
  }

  const maxProjects = req.user.planLimits?.maxProjects ?? 3;
  const count = await Project.countDocuments({ owner: req.user._id });

  if (count >= maxProjects) {
    return res.status(403).json({
      success: false,
      limitReached: true,
      message: `Free plan limit reached (${count}/${maxProjects}). Upgrade to Pro for unlimited projects.`,
    });
  }
  next();
};
```

---

## 5. Financial & Audit Service (MySQL) (`src/services/auditService.js`)

```js
import { getMySQLPool } from '../config/db.js';

export const recordPaymentAndAudit = async ({
  userId,
  userEmail,
  plan,
  amount,
  status,
  stripeInvoiceId,
  stripePaymentIntentId = null,
  action,
  metadata = {},
}) => {
  const pool = getMySQLPool();
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    await conn.query(
      `INSERT INTO payments (user_id, user_email, plan, amount, currency, status, stripe_invoice_id, stripe_payment_intent_id)
       VALUES (?, ?, ?, ?, 'inr', ?, ?, ?)`,
      [String(userId), userEmail, plan, amount, status, stripeInvoiceId, stripePaymentIntentId]
    );

    await conn.query(
      `INSERT INTO audit_logs (actor_id, actor_email, action, amount, reference_id, metadata)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [String(userId), userEmail, action, amount, stripeInvoiceId, JSON.stringify(metadata)]
    );

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

export const recordAuditOnly = async ({ actorId, actorEmail, action, referenceId = null, metadata = {} }) => {
  const pool = getMySQLPool();
  await pool.query(
    `INSERT INTO audit_logs (actor_id, actor_email, action, reference_id, metadata)
     VALUES (?, ?, ?, ?, ?)`,
    [String(actorId), actorEmail, action, referenceId, JSON.stringify(metadata)]
  );
};
```

---

## 6. Express App & Routes (`src/server.js`)

Key REST endpoints expected by the rewritten `client/src/api.js`:
- `GET /api/health` — Public health check
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` — Auth & JWT issuance (with demo seeding for `user@planboard.com`, `pro@planboard.com`, `admin@planboard.com`)
- `GET /api/projects`, `POST /api/projects` (guarded by `protect`, `requirePermission('projects:create')`, `checkProjectLimit`), `DELETE /api/projects/:id`
- `GET /api/plans` — Public pricing plans list
- `POST /api/billing/create-checkout-session`, `POST /api/billing/webhook` (mounted with `express.raw({ type: 'application/json' })` before `express.json()`), `POST /api/billing/dev-simulate-upgrade`, `POST /api/billing/cancel-subscription`, `GET /api/billing/history` (reads from MySQL `payments`)
- `GET /api/admin/stats` (aggregates MongoDB users/projects + MySQL `SUM(amount)` revenue), `GET /api/admin/users`, `GET /api/admin/audit-logs` (reads from MySQL `audit_logs`) — all guarded by `protect`, `requireRole('admin')`, and `requirePermission(...)`.

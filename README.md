# Real-Time Multilingual Government Order Publishing Platform

A centralized, production-oriented digital platform that empowers government departments and authorized officers to create, manage, translate, approve, publish, distribute, and track official government orders across multiple Indian and international languages.

Built with **Next.js (App Router, React 18, TypeScript, Tailwind CSS)** on the frontend and **Node.js, Express.js (TypeScript), Socket.IO, MongoDB & Mongoose ODM** on the backend.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    subgraph Frontend["Frontend (Next.js 14 App Router + TypeScript)"]
        PublicPortal["Public Citizen Portal (/, /public, /track)"]
        OfficerPortal["Officer Workspace (/documents, /editor, /invoices)"]
        ReviewerPortal["Reviewer Inbox (/approvals)"]
        AdminDashboard["Analytics Dashboard (/dashboard)"]
    end

    subgraph Backend["Backend (Express.js + TypeScript REST & Socket.IO)"]
        AuthMiddleware["JWT & RBAC Security Middleware"]
        DocController["Government Order Controller"]
        TransService["Modular Translation Service (Bhashini-Ready)"]
        AIService["AI Writing & Suggestion Assistant"]
        VoiceService["Voice Dictation Adapter"]
        PDFService["PDFKit & QR Verification Generator"]
        SocketManager["Socket.IO Real-Time Gateway"]
    end

    subgraph Database["Database & Real-Time Storage"]
        MongoDB[(MongoDB Atlas / Local)]
        Collections["Users, Departments, GovDocuments, Translations, Approvals, Invoices, AuditLogs, Notifications"]
    end

    Frontend -->|REST API / HTTPS| Backend
    Frontend <-->|WebSocket Events| SocketManager
    Backend -->|Mongoose ODM| MongoDB
```

---

## 🚀 Key Features

1. **Role-Based Access Control (RBAC)**:
   - **Super Administrator**: Department management, platform-wide audit logs, global analytics.
   - **Department Administrator**: Department officers, document permissions, and department analytics.
   - **Government Officer**: Order creation, rich-text editor, AI writing assistant, voice dictation, draft saving, version tracking.
   - **Reviewer**: Document review inbox, approval, rejection with formal reasons, correction requests.
   - **Citizen / Public User**: Public gazette search, filter by department/category/language, live order tracking, and PDF download with QR verification.

2. **Multilingual Translation System**:
   - Translates official documents across **Hindi, Punjabi, Bengali, Tamil, Telugu, Marathi, Gujarati, Urdu, Kannada, Malayalam, Odia, and English**.
   - Modular translation adapter with token preservation for reference numbers (e.g. `GO-2026-000124`), financial figures (e.g. `₹15,00,000`), and official legal terminology.
   - Side-by-side original and translated viewing with certification workflow.

3. **Voice-to-Text Document Dictation**:
   - Web Speech API integration with server-side dictation formatting.
   - Automated punctuation, full-stop conversion, and paragraph breaks.

4. **AI Writing Assistant**:
   - Formal tone transformation (converts informal drafting notes into authoritative administrative gazette phrasing).
   - Missing fields analyzer (suggests missing subject, department, effective date, or target audience before submission).
   - Executive summary and financial sanction extraction.

5. **Approval & Publishing Lifecycle**:
   - `DRAFT` ➔ `SUBMITTED` ➔ `UNDER_REVIEW` ➔ `CORRECTION_REQUIRED` ➔ `APPROVED` ➔ `PUBLISHED`.
   - Immutable audit trail recording every state change and user action.

6. **Live Document Tracking**:
   - Real-time Socket.IO updates for citizens entering reference numbers (e.g. `GO-FIN-2026-000101`).
   - Visual progress timeline without leaking confidential internal notes.

7. **Multilingual Invoice & Challan Generator**:
   - Automated invoice numbering (`INV-DEPT-YYYY-XXXXX`), tax/GST calculation, line items, and downloadable bilingual PDF with QR verification code.

8. **Admin Operations & Analytics Dashboard**:
   - 100% database-driven statistics: total orders, published, under review, approved, drafts, category breakdown, language distribution, and department rankings.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide React, Socket.IO Client |
| **Backend** | Node.js, Express.js, TypeScript, Socket.IO, Helmet, Express Rate Limit, JWT, bcryptjs |
| **Database** | MongoDB with Mongoose ODM (Indexes, Relations, Schemas) |
| **Export & Verification** | PDFKit, QRCode |
| **AI & Voice** | Modular Translation Adapter (Bhashini-compatible), Web Speech API |

---

## 🔐 Pre-seeded Test Accounts

Run the database seed script to initialize test departments and users:

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Super Admin** | `admin@gov.in` | `Admin@123` | Full platform, departments, global audit |
| **Dept Admin** | `deptadmin.fin@gov.in` | `Admin@123` | Department of Finance administration |
| **Govt Officer** | `officer.sharma@gov.in` | `Officer@123` | Order drafting, voice, invoices |
| **Reviewer** | `reviewer.patel@gov.in` | `Reviewer@123` | Approval inbox, verify translations |
| **Citizen** | `citizen.kumar@gmail.com` | `Citizen@123` | Public gazette search & tracking |

*(Note: The login screen also features 1-click Quick Test Role Switcher buttons).*

---

## 💻 Installation & Setup

### Prerequisites
- Node.js v18+ (tested on Node.js v24)
- MongoDB instance (MongoDB local service on `mongodb://127.0.0.1:27017` or MongoDB Atlas URI)

### 1. Clone & Configure Environment

**Backend Environment (`backend/.env`):**
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
MONGODB_URI=mongodb://127.0.0.1:27017/gov_orders_db
JWT_SECRET=gov_order_super_secure_jwt_secret_key_2026_dev_prod
JWT_EXPIRES_IN=7d
AI_PROVIDER=modular-service
UPLOAD_DIR=./uploads

# Optional external Bhashini credentials
BHASHINI_API_KEY=
BHASHINI_USER_ID=
BHASHINI_PIPELINE_ID=
```

**Frontend Environment (`frontend/.env.local`):**
```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:5000/api
NEXT_PUBLIC_SOCKET_URL=http://127.0.0.1:5000
```

### 2. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Seed Database & Run Tests

```bash
# From the backend directory:
cd backend

# Populate initial departments, sample orders and test accounts
npm run seed

# Run automated test suite
npm test
```

### 4. Start Development Servers

```bash
# Terminal 1: Start Backend (Port 5000)
cd backend
npm run dev

# Terminal 2: Start Frontend (Port 3000)
cd frontend
npm run dev
```

Visit **http://localhost:3000** in your web browser.

---

## 🧪 Testing Verification

The backend includes an automated test runner (`backend/src/tests/runTests.ts`) verifying:
- JWT generation and payload verification
- Unique reference number generation (`GO-DEPT-YYYY-XXXXXX` and `INV-DEPT-YYYY-XXXXX`)
- Multilingual translation and token preservation (dates, amounts, reference IDs)
- AI draft generation and formal tone transformation
- Voice transcription cleanup and punctuation
- PDF generation with QR verification code buffers

Run anytime with:
```bash
cd backend
npm test
```

---

## 📦 Cloud Deployment Guide (Render & Vercel)

### 1. Database Setup: MongoDB Atlas (Free Tier)
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free M0 cluster.
2. In **Network Access**, add IP `0.0.0.0/0` (Allow Access from Anywhere).
3. In **Database Access**, create a user (e.g. `govadmin` with a strong password).
4. Click **Connect ➔ Drivers (Node.js)** and copy your connection string:
   ```
   mongodb+srv://govadmin:<password>@cluster0.abcde.mongodb.net/gov_orders_db?retryWrites=true&w=majority
   ```

---

### 2. Backend Deployment: Render (Web Service)
1. Push your project to GitHub.
2. Go to your [Render Dashboard](https://dashboard.render.com/) and click **New + ➔ Web Service**.
3. Select your GitHub repository.
4. Configure the service settings:
   - **Name**: `gov-order-backend`
   - **Region**: Choose nearest (e.g., Singapore / Frankfurt / Oregon)
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Plan**: `Free`
5. Under **Environment Variables**, add:
   | Key | Recommended Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `PORT` | `10000` |
   | `MONGODB_URI` | `your_mongodb_atlas_connection_string` |
   | `JWT_SECRET` | `generate_or_paste_secure_jwt_random_string` |
   | `CLIENT_URL` | `https://your-frontend-app.vercel.app` *(or `*` during initial testing)* |
   | `AI_PROVIDER` | `mock-bhashini` *(or `bhashini` if API key is provided)* |
6. Click **Deploy Web Service**.
7. *Note*: The backend features **automatic zero-configuration seeding**! If your Atlas database is empty upon the first deploy, it will automatically populate with all departments, sample government orders, and test users. Copy your backend service URL (e.g. `https://gov-order-backend.onrender.com`).

---

### 3. Frontend Deployment: Vercel
1. Go to [Vercel](https://vercel.com/) and click **Add New… ➔ Project**.
2. Import your GitHub repository.
3. In the project configuration:
   - **Framework Preset**: `Next.js`
   - **Root Directory**: Click *Edit* and select `frontend`
4. Expand **Environment Variables** and add:
   | Key | Value |
   |---|---|
   | `NEXT_PUBLIC_API_URL` | `https://gov-order-backend.onrender.com/api` |
   | `NEXT_PUBLIC_SOCKET_URL` | `https://gov-order-backend.onrender.com` |
5. Click **Deploy**. Vercel will build and launch your Next.js 14 App Router application with static & dynamic SSR routing worldwide.
6. Once deployed, update your `CLIENT_URL` variable in Render to your Vercel URL (e.g. `https://your-project.vercel.app`).

---

## ⚡ 1-Click Test & Demo Experience

The platform includes **1-Click Instant Demo Authentication**:
- Visit `/login` on any device or browser.
- Click any of the dedicated role buttons:
  - 👑 **Super Admin**: Access platform-wide audits, analytics, user role administration, and department catalog.
  - 🏢 **Dept Admin**: Manage departmental documents, assign officer reviewers, view department statistics.
  - ✍️ **Govt Officer**: Draft official orders, use Web Speech voice dictation, AI writing assistant, attach files, generate bilingual billing invoices.
  - 🔍 **Reviewer**: Inspect pending orders, review AI translations side-by-side, approve or return with remarks.
  - 🌐 **Citizen**: Browse authentic gazette releases, search, filter, download tamper-evident PDFs with QR verification, track orders via live reference timeline.
- Also supports **Continue with Google** for single-sign-on.

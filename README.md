# Inquiro – Client Inquiry & Management System

> **A Commercial-Grade, Full-Stack CRM Web Application**  
> Developed for Practical Technical Interview Examination.  
> **Frontend:** React.js (Vite) + Tailwind CSS + Framer Motion  
> **Backend:** Node.js + Express.js + REST API  
> **Database:** MySQL 8.0+ via `mysql2/promise` Connection Pool  

---

## 📑 Table of Contents
1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Architecture & Design Decisions](#3-architecture--design-decisions)
4. [Project Folder Structure](#4-project-folder-structure)
5. [Database Schema & Design](#5-database-schema--design)
6. [Prerequisites & System Requirements](#6-prerequisites--system-requirements)
7. [Installation & Setup Guide](#7-installation--setup-guide)
8. [Running the Application](#8-running-the-application)
9. [Complete REST API Documentation](#9-complete-rest-api-documentation)
10. [Security Measures Implemented](#10-security-measures-implemented)
11. [Automated & Manual Testing Guide](#11-automated--manual-testing-guide)
12. [Live Interview Demonstration Script](#12-live-interview-demonstration-script)
13. [Technical Interview Questions & Answers](#13-technical-interview-questions--answers)

---

## 1. Project Overview

**Inquiro** is a production-quality Client Inquiry & Management System built to address modern SaaS customer intake and administration workflows. It comprises two seamlessly connected modules:

1. **Customer-Facing Inquiry Portal:**
   - Responsive landing page featuring service offerings, a transparent 3-step project workflow, and an interactive inquiry intake form.
   - Dual-layer validation (client-side instantaneous feedback + server-side schema verification).
   - Generates unique reference ticket identifiers (`#INQ-XXXX`) and assigns inquiries an automatic status of `Pending`.
   - Prevents duplicate and rapid flood submissions.
2. **Administrative Management Console:**
   - Dedicated split-screen login page with rate-limiting defense and bcrypt password verification.
   - Secure server-side sessions using `httpOnly` signed cookies and session regeneration to prevent session fixation.
   - Real-time KPI summary cards (*Total*, *Pending*, *In Progress*, *Completed*) queried directly from MySQL via conditional aggregation.
   - Interactive data table supporting name/email search, status filtering, date sorting, and pagination.
   - Full inquiry inspection modal with un-truncated project descriptions and direct status transition controls.
   - Destructive action confirmation modal protecting against accidental deletions.

---

## 2. Technology Stack

### Frontend
- **React.js (v18/19)** with **Vite** build tooling for sub-second HMR and optimized asset bundling.
- **Tailwind CSS (v3)** for utility-first SaaS design tokens, responsive breakpoints, and consistent spacing.
- **Framer Motion** for physics-based spring animations, modal scaling transitions, and smooth route changes.
- **Lucide React** for modern, uniform SVG icons matching Stripe/Linear aesthetics.
- **React Router DOM (v6)** for client-side routing, protected route guards, and URL query parameter state syncing.
- **Axios** with `withCredentials: true` for automatic cross-origin session cookie attachment.

### Backend
- **Node.js (v24)** with **Express.js (v4)** REST API architecture.
- **mysql2/promise** connection pool (`createPool`) supporting asynchronous query execution and prepared statements.
- **bcrypt** for salted, cost-factored password hashing (10 salt rounds).
- **express-session** for server-side session management with `httpOnly`, `sameSite: 'lax'` cookie settings.
- **express-validator** for server-side request sanitization and schema validation.
- **helmet** for setting secure HTTP response headers.
- **express-rate-limit** for throttling brute-force login attempts and public form flooding.

### Database
- **MySQL (v8.0+)** relational database engine using `utf8mb4` character set and `utf8mb4_unicode_ci` collation.
- Parameterized SQL queries preventing SQL injection vulnerabilities.

---

## 3. Architecture & Design Decisions

```
                     ┌─────────────────────────────────────────────────────────┐
                     │            Client Browser / React Frontend              │
                     │    (Vite + React Router + Tailwind CSS + Framer Motion) │
                     └────────────────────────────┬────────────────────────────┘
                                                  │
                                                  │ HTTP / JSON REST APIs (Port 5000)
                                                  │ (Axios with withCredentials: true)
                                                  ▼
                     ┌─────────────────────────────────────────────────────────┐
                     │             Node.js / Express REST Backend              │
                     │  - Helmet (Security headers)                            │
                     │  - CORS (Credentials & origin whitelist)                │
                     │  - express-rate-limit (Brute-force protection)          │
                     │  - express-session (HTTP-only secure cookie session)    │
                     │  - express-validator (Server-side schema validation)    │
                     │  - bcrypt (Password verification & hashing)             │
                     └────────────────────────────┬────────────────────────────┘
                                                  │
                                                  │ Parameterized SQL queries (Port 3306)
                                                  │ (mysql2/promise Connection Pool)
                                                  ▼
                     ┌─────────────────────────────────────────────────────────┐
                     │                 MySQL 8.0 Database                      │
                     │            `client_inquiry_system`                      │
                     │  - `admins` (id, name, email, password, created_at)     │
                     │  - `inquiries` (id, name, email, phone, service, ...)   │
                     └─────────────────────────────────────────────────────────┘
```

1. **Why Session Cookies over JWT in localStorage?**
   Storing JWT tokens in `localStorage` makes them accessible to JavaScript, leaving the application vulnerable to token theft via Cross-Site Scripting (XSS). An `httpOnly` cookie cannot be read by JavaScript `document.cookie`, mitigating credential theft attacks.
2. **Why Connection Pooling?**
   Creating a new MySQL connection per request introduces TCP handshake overhead and can exhaust database connections under concurrent traffic. The `mysql2` connection pool leases pre-warmed connections and reclaims them immediately upon query completion.

---

## 4. Project Folder Structure

```
crm for job/
├── backend/
│   ├── config/
│   │   ├── db.js                 # mysql2 connection pool with smart credentials fallback
│   │   └── session.js            # express-session configuration (httpOnly, sameSite, secret)
│   ├── controllers/
│   │   ├── authController.js     # Admin login, logout, get current session, change password
│   │   ├── inquiryController.js  # Submit inquiry, list, get details, status update, track, delete
│   │   └── dashboardController.js# Real-time KPI counts & status breakdown chart
│   ├── middleware/
│   │   ├── authMiddleware.js     # Protected route gate (blocks unauthenticated access)
│   │   ├── validationMiddleware.js# Collects express-validator errors and formats JSON
│   │   ├── rateLimiter.js        # Sensitive endpoint throttling (login & submit)
│   │   └── errorHandler.js       # Centralized 500 & operational error response
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth/* (login, logout, me, change-password)
│   │   ├── inquiryRoutes.js      # /api/inquiries/* (submit, track, list, details, update, delete)
│   │   └── dashboardRoutes.js    # /api/dashboard/* (stats, recent)
│   ├── services/
│   │   └── notificationService.js# Automated WhatsApp & Email message generator & logger
│   ├── tests/
│   │   ├── run-all.js            # Unified test suite runner (runs all suites with summary)
│   │   ├── api.test.js           # 17-point REST API integration tests & RBAC
│   │   ├── auth.test.js          # Authentication lifecycle & password change test
│   │   ├── scenarios.test.js     # SQL Injection, XSS, boundary condition tests
│   │   └── tracking.test.js      # Customer inquiry tracking & code lookup tests
│   ├── validators/
│   │   ├── authValidators.js     # Validation rules for admin login
│   │   └── inquiryValidators.js  # Validation rules for submission & status changes
│   ├── .env                      # Active backend environment variables
│   ├── .env.example              # Template of all backend configuration values
│   ├── app.js                    # Express app initialization, CORS, Helmet, routes
│   ├── server.js                 # HTTP listener & database connection check
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── axiosClient.js    # Pre-configured Axios instance (baseURL, credentials)
│   │   ├── components/
│   │   │   ├── common/           # PageTransition, Toast, ProtectedRoute
│   │   │   ├── landing/          # Navbar, HeroSection, ServiceCards, HowItWorks, InquiryForm, TrackInquiryModal, Footer
│   │   │   └── dashboard/        # Sidebar, Topbar, KpiCard, InquiryTable, StatusDistributionChart, ChangePasswordModal, Modals
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Global user state, login, logout, and auth check
│   │   ├── layouts/
│   │   │   └── AdminLayout.jsx   # Dashboard shell with responsive sidebar & topbar
│   │   ├── pages/
│   │   │   ├── CustomerInquiryPage.jsx # Full customer landing page
│   │   │   ├── AdminLoginPage.jsx      # Split-screen SaaS admin login
│   │   │   ├── AdminDashboardPage.jsx  # Metrics overview, chart & recent inquiries
│   │   │   └── InquiriesListPage.jsx   # Dedicated table view with search/filter/sort
│   │   ├── utils/
│   │   │   └── validators.js     # Client-side form validation rules
│   │   ├── App.jsx               # React Router configuration & route guards
│   │   ├── main.jsx              # React DOM bootstrap
│   │   └── index.css             # Tailwind base, components, and utilities
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
├── database/
│   ├── migrations/               # Historical schema migration scripts
│   │   ├── 001_create_notifications_table.js
│   │   └── 002_add_channel_to_notifications.js
│   ├── schema.sql                # Complete canonical MySQL DDL (all 3 tables, keys, indexes)
│   ├── client_inquiry_system_export.sql # Full SQL dump with sample records & notifications
│   └── seed-admin.js             # Standalone CLI admin provisioning script
│
├── .env.example                  # Root environment template
├── .gitignore                    # Comprehensive Git ignore rules
├── package.json                  # Root monorepo convenience scripts (npm test, npm run dev, etc.)
└── README.md                     # Comprehensive project documentation
```

---

## 5. Database Schema & Design

Database Name: **`client_inquiry_system`**  
Character Set: **`utf8mb4`** | Collation: **`utf8mb4_unicode_ci`**

### Table 1: `admins`
Stores administrator credentials with salted bcrypt password hashes.
```sql
CREATE TABLE `admins` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_admin_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### Table 2: `inquiries`
Stores customer inquiries with status lifecycle and search indexes.
```sql
CREATE TABLE `inquiries` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `service` VARCHAR(100) NOT NULL,
  `message` TEXT NOT NULL,
  `status` ENUM('Pending', 'In Progress', 'Completed') NOT NULL DEFAULT 'Pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_email` (`email`),
  KEY `idx_name_email` (`name`, `email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### Table 3: `inquiry_notifications`
Stores customer automated messages, confirmation receipts, and WhatsApp alerts with cascading deletion.
```sql
CREATE TABLE `inquiry_notifications` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `inquiry_id` INT UNSIGNED NOT NULL,
  `recipient_email` VARCHAR(150) NOT NULL,
  `channel` ENUM('email', 'whatsapp') NOT NULL DEFAULT 'email',
  `type` ENUM('submission_confirmation', 'status_update', 'whatsapp_alert') NOT NULL DEFAULT 'submission_confirmation',
  `subject` VARCHAR(255) NOT NULL,
  `message` TEXT NOT NULL,
  `sent_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_inquiry_id` (`inquiry_id`),
  KEY `idx_channel` (`channel`),
  CONSTRAINT `fk_inquiry_notif`
    FOREIGN KEY (`inquiry_id`) REFERENCES `inquiries` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## 6. Prerequisites & System Requirements

Ensure the following tools are installed on your machine:
- **Node.js:** v18.0.0 or higher (Tested on `v24.12.0`)
- **npm:** v9.0.0 or higher (Tested on `11.6.2`)
- **MySQL Server:** v8.0 or higher running on port `3306` (or through XAMPP / WAMP)

---

## 7. Installation & Setup Guide

### Step 1: Install Backend Dependencies
Open your terminal in the project root:
```bash
cd backend
npm install
```

### Step 2: Install Frontend Dependencies
Open a second terminal or navigate to `frontend`:
```bash
cd ../frontend
npm install
```

### Step 3: Configure Environment Variables
Copy `.env.example` into `backend/.env`:
```bash
# In backend/.env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_NAME=client_inquiry_system
DB_USER=root
DB_PASS=1234
DB_CONNECTION_LIMIT=10
SESSION_SECRET=inquiro_crm_secure_session_secret_key_2026
FRONTEND_URL=http://localhost:5173
```
*(Note: `backend/config/db.js` has built-in smart fallback: if password `1234` fails, it automatically tests an empty password `''` so it seamlessly connects across default XAMPP and custom MySQL installations).*

### Step 4: Seed the Database
From the project root, run:
```bash
node database/seed-admin.js
```
This script automatically:
1. Creates the database `client_inquiry_system` if it does not exist.
2. Applies the `admins` and `inquiries` schema with indexes.
3. Provisions the default admin: `admin@inquiro.com` with password `AdminPassword@123`.
4. Seeds 7 realistic inquiries spanning all status categories.

---

## 8. Running the Application

### 1. Start the Backend API Server
```bash
cd backend
npm start
```
The backend server will start on **`http://localhost:5000`**.  
Verify health by visiting: `http://localhost:5000/api/health`

### 2. Start the Frontend Development Server
In a separate terminal:
```bash
cd frontend
npm run dev
```
The React frontend will start on **`http://localhost:5173`**.

---

## 9. Complete REST API Documentation

### Public Endpoints
#### `GET /api/health`
- **Description:** Verifies server health and uptime.
- **Response:** `200 OK` `{ "status": "healthy", "uptime": 123.45 }`

#### `POST /api/inquiries`
- **Description:** Submit a new customer inquiry. Status automatically set to `Pending`.
- **Rate Limit:** 10 requests per minute per IP.
- **Request Body:**
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "+1 (555) 019-2834",
    "service": "Web Application Development",
    "message": "We need a scalable React and Node.js CRM platform."
  }
  ```
- **Success Response:** `201 Created`
  ```json
  {
    "success": true,
    "message": "Thank you! Your inquiry has been submitted successfully.",
    "data": {
      "id": 19,
      "ticket_id": "#INQ-0019",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "service": "Web Application Development",
      "status": "Pending"
    }
  }
  ```

---

### Authentication Endpoints
#### `POST /api/auth/login`
- **Description:** Authenticates administrator and creates server-side session cookie.
- **Rate Limit:** 10 attempts per 15 minutes per IP.
- **Request Body:** `{ "email": "admin@inquiro.com", "password": "AdminPassword@123" }`
- **Success Response:** `200 OK` with `Set-Cookie: inquiro_sid=...; HttpOnly; SameSite=Lax`

#### `POST /api/auth/logout`
- **Description:** Destroys server-side session and clears `inquiro_sid` cookie.
- **Success Response:** `200 OK` `{ "success": true, "message": "Successfully logged out." }`

#### `GET /api/auth/me`
- **Description:** Returns currently authenticated administrator.
- **Headers:** Includes session cookie automatically.
- **Success Response:** `200 OK` `{ "success": true, "data": { "admin": { "id": 1, "name": "System Administrator", "email": "admin@inquiro.com" } } }`
- **Unauthenticated Response:** `401 Unauthorized`

---

### Protected Administrative Endpoints (Session Required)
#### `GET /api/dashboard/stats`
- **Description:** Returns real-time KPI metrics, status distribution, and service demand breakdown.
- **Success Response:** `200 OK`
  ```json
  {
    "success": true,
    "data": {
      "stats": { "total": 8, "pending": 3, "in_progress": 2, "completed": 3 },
      "statusDistribution": [
        { "status": "Pending", "count": 3 },
        { "status": "In Progress", "count": 2 },
        { "status": "Completed", "count": 3 }
      ],
      "serviceBreakdown": [
        { "service": "UI/UX Design", "count": 2 }
      ]
    }
  }
  ```

#### `GET /api/dashboard/recent-inquiries?limit=5`
- **Description:** Returns the 5 latest submitted client inquiries.

#### `GET /api/inquiries`
- **Description:** Retrieves paginated inquiries supporting search, filter, and sort.
- **Query Parameters:**
  - `q`: Search substring matching `name` OR `email`.
  - `status`: Filter by `Pending`, `In Progress`, or `Completed`.
  - `sort`: `latest` (default) or `oldest`.
  - `page`: Page number (default `1`).
  - `limit`: Records per page (default `10`).
- **Success Response:** `200 OK` `{ "success": true, "data": { "inquiries": [...], "pagination": { "total": 8, "page": 1, "totalPages": 1, "hasNext": false, "hasPrev": false } } }`

#### `GET /api/inquiries/:id`
- **Description:** Retrieves complete inquiry details for inspection modal.

#### `PATCH /api/inquiries/:id/status`
- **Description:** Updates inquiry status workflow.
- **Request Body:** `{ "status": "In Progress" }` (Allowed: `Pending`, `In Progress`, `Completed`)
- **Success Response:** `200 OK` returns updated inquiry and fresh KPI statistics.

#### `DELETE /api/inquiries/:id`
- **Description:** Permanently deletes an inquiry from MySQL.
- **Success Response:** `200 OK` returns deleted ID and fresh KPI statistics.

---

## 10. Security Measures Implemented

| Security Threat | Implementation Defense |
|---|---|
| **SQL Injection** | 100% Parameterized queries using `mysql2/promise` (`pool.execute(sql, [params])`). User input never touches the SQL parser. |
| **Password Storage** | `bcrypt` hashing with salt rounds (cost factor 10). Passwords are never stored in plaintext. |
| **Session Hijacking / XSS** | Session IDs stored in signed cookies marked `httpOnly: true` (inaccessible to JavaScript) and `sameSite: 'lax'`. |
| **Session Fixation** | `req.session.regenerate()` is executed upon successful login, issuing a fresh cryptographic session identifier. |
| **Brute-Force Attacks** | `express-rate-limit` enforces a maximum of 10 login attempts per 15-minute window per IP. |
| **Form Flooding** | Public submission rate-limited to 10 inquiries per minute, plus a 60-second duplicate email prevention check. |
| **HTTP Security Headers** | `helmet` middleware sets secure headers including `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, and removes `X-Powered-By`. |
| **Strict Method Enforcement** | Destructive actions strictly prohibited via GET. State modification requires `PATCH` and `DELETE`. |

---

## 11. Automated & Manual Testing Guide

### Running Automated Integration Tests
The backend includes an automated 17-point test runner verifying all REST endpoints:
```bash
node backend/test-api.js
```
**Expected Output:** `17/17 Passed (100%)`

### Manual Verification Checklist
1. **Public Website (`http://localhost:5173/`):**
   - Click "Submit Inquiry" with empty fields &rarr; Notice inline red error messages.
   - Enter invalid email & phone &rarr; Notice specific format validation messages.
   - Fill out form and submit &rarr; Green success card appears with generated `#INQ-XXXX` ticket.
2. **Admin Authentication (`http://localhost:5173/admin/login`):**
   - Attempt visiting `/admin/dashboard` directly &rarr; Intercepted and redirected to login.
   - Enter invalid password &rarr; Error alert displays.
   - Click "Auto-fill Demo Credentials" and submit &rarr; Successfully redirects to Dashboard.
3. **Admin Dashboard (`http://localhost:5173/admin/dashboard`):**
   - Verify KPI cards display real counts matching MySQL.
   - Click "Refresh Metrics" &rarr; Confirms live query execution.
4. **Inquiry Management (`http://localhost:5173/admin/inquiries`):**
   - Search by customer name &rarr; Table filters instantly.
   - Filter by status tabs (Pending, In Progress, Completed) &rarr; Table updates.
   - Change a row's status inline &rarr; Status badge updates, toast appears, and database updates.
   - Click Eye icon &rarr; Modal displays un-truncated message.
   - Click Trash icon &rarr; Confirm deletion modal opens, record purges from MySQL.
   - Log out &rarr; Session destroyed, redirected to login.

---

## 12. Live Interview Demonstration Script

Follow this script during your technical interview:

1. **Architecture Overview (1 min):**
   *"This is Inquiro, a full-stack Client Inquiry & Management System. The frontend is a React Single Page Application built with Vite and Tailwind CSS. The backend is an Express REST API connected to MySQL 8.0 via a connection pool. Authentication uses secure server-side sessions with httpOnly cookies."*
2. **Customer Submission Flow (2 mins):**
   - Navigate to `http://localhost:5173/`.
   - Point out the responsive layout, service cards, and 3-step timeline.
   - Click a service card (e.g., *UI/UX Design*) &rarr; Show that it smoothly scrolls and auto-selects the category in the form.
   - Submit an inquiry &rarr; Highlight the loading indicator and reference ticket `#INQ-XXXX`.
3. **Admin Authentication Flow (2 mins):**
   - Navigate to `/admin/dashboard` without logging in &rarr; Show that `ProtectedRoute` blocks access and redirects to `/admin/login`.
   - On the split-screen login page, use the **Auto-fill Demo Credentials** button.
   - Explain: *"Passwords are verified with bcrypt. Upon verification, `session.regenerate()` creates a fresh session identifier to protect against session fixation."*
4. **Admin Dashboard Metrics (2 mins):**
   - Point out the 4 KPI cards: *"Notice the inquiry we just submitted is already reflected in the live Total and Pending counts. All figures come from a single conditional aggregation query in MySQL."*
   - Show the visual status breakdown and the service demand ranking.
5. **Inquiry Management & CRUD (3 mins):**
   - Navigate to **All Inquiries**.
   - Type the customer's name into the search bar &rarr; Show that it queries MySQL with `LIKE ?`.
   - Filter by **Pending** &rarr; Show URL query synchronization (`?status=Pending`).
   - Click **View (Eye)** &rarr; Show full message modal. Change status to **In Progress** and save &rarr; Point out the success toast and updated badge.
   - Click **Delete (Trash)** &rarr; Show confirmation modal. Confirm deletion &rarr; Row is removed from the table and purged from MySQL.
   - Click **Log Out** &rarr; Show that session is terminated.

---

## 13. Technical Interview Questions & Answers

### Q1: Why did you choose React + Vite over traditional server-rendered templates?
> **Answer:**  
> *"In a CRM application, administrators perform rapid micro-actions: filtering by status, searching records, updating statuses, and deleting entries. In a server-rendered application, every action triggers a full page refresh that re-transmits HTML and re-executes DOM layout. With a React SPA, only the targeted state and DOM nodes update asynchronously via REST APIs, providing immediate feedback and an app-like user experience."*

### Q2: How does the application prevent SQL Injection?
> **Answer:**  
> *"We use parameterized prepared statements through `mysql2/promise` (`pool.execute()`). Instead of concatenating user strings into SQL queries, user inputs are transmitted as separate data parameters represented by `?` placeholders. The MySQL database server parses and compiles the query structure first, treating the inputs strictly as literal data, which prevents user input from altering query logic."*

### Q3: Why is `express-validator` used if the frontend already validates forms?
> **Answer:**  
> *"Client-side validation is purely for user experience (providing instant feedback). Any client-side check can be bypassed by disabling JavaScript or issuing HTTP requests directly via curl or Postman. Backend validation is the mandatory security perimeter ensuring only clean, strictly-typed data enters the database."*

### Q4: What is the benefit of `mysql2` connection pooling?
> **Answer:**  
> *"Opening a new TCP connection to MySQL for every incoming HTTP request introduces latency and can exhaust MySQL connection limits. A connection pool maintains an active pool of open connections, leases one to an incoming request, and reclaims it upon query resolution, maximizing throughput and server stability."*

---

*Inquiro Client Inquiry & Management System &bull; Practical Technical Assessment Deliverable &bull; Node.js, Express, MySQL, React, Vite*

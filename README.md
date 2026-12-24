# 🍽️ DineFlow — On-Demand Multi-Cuisine Ordering & Kitchen Operations Platform

![DineFlow Banner](frontend/src/assets/header_img.png)

![React](https://img.shields.io/badge/React-18%20%2F%2019-61DAFB?style=flat-square&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express%205-339933?style=flat-square&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20%26%20Mongoose-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Stripe](https://img.shields.io/badge/Payments-Stripe%20Checkout-635BFF?style=flat-square&logo=stripe&logoColor=white)
![Auth](https://img.shields.io/badge/Auth-JWT%20%2B%20Google%20OAuth-FF6347?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-black?style=flat-square)

An end-to-end **MERN food ordering storefront and kitchen operations suite** combining a login-gated customer portal (`256` curated dishes across `16` cuisines), Stripe Checkout with discount coupons and server-side session verification, live order status tracking, an interactive customer support desk, and a JWT-protected Admin Operations Console.

---

## 🌐 Live Deployments

| Service | Description | URL |
| :--- | :--- | :--- |
| **Customer Storefront** | Ordering portal, cart, Stripe checkout & tracking | https://food-delivery-frontend-e9mi.onrender.com |
| **Admin Operations Console** | Kitchen dashboard, order dispatch, menu & ticket management | https://food-delivery-admin-1p2f.onrender.com |
| **REST API Backend** | Express API, MongoDB models, Stripe & auth services | https://food-delivery-backend-7ntt.onrender.com |

---

## ✨ Platform Highlights

### 🛒 Customer Ordering Portal (`frontend/`)

1. **Authentication & Login Gate (`/login`)**
   - Full-screen, food-themed sign-in and sign-up flow required before accessing the storefront
   - **Google Identity Services** (`VITE_GOOGLE_CLIENT_ID`) with server-side ID token verification (`GOOGLE_CLIENT_ID`)
   - **Forgot Password & OTP Reset** featuring a 6-digit expiring verification code (`10` min TTL, optional Resend delivery)

2. **Discovery Home (`/`) & Complete Menu (`/menu`)**
   - **Home Showcase**: Live kitchen badge, daily-rotating **Popular right now** cuisine pills, `16` cuisine categories, `256+` dishes (`8 Veg + 8 Non-Veg` on mixed cuisines; `16` varieties/flavours on South Indian, Pure Veg, Deserts, Cake, and Beverages), and interactive app download preview modal
   - **Complete Menu (`/menu`)**: `8×2` responsive visual cuisine gallery, `All / Pure Veg / Non-Veg` filter pills, `Under $12` quick filter, real-time dish search, multi-criteria sorting, inline Top-4 → all-16 category expansion, and Dish Quick-View modal

3. **3-Step Checkout Flow (`/cart` → `/order` → `/verify`)**
   - **Step 1 — Basket (`/cart`)**: Live item controls, cooking/delivery notes, skip-cutlery toggle, **Complete Your Meal** upsells (`Beverages` & `Deserts`), and verified percentage/free-delivery promo codes (`FREEDEL` waives the flat `$2.00` delivery fee; `20%` discount coupon up to `$6`)
   - **Step 2 — Delivery Details (`/order`)**: Auto-fills Name, Email, Phone, Address, and Delivery Note from saved profile details with double-submit protection
   - **Step 3 — Stripe Verification (`/verify`)**: Verifies the Stripe Checkout `session_id` server-side before marking the order as paid and clearing the user's cart

4. **Order Tracking (`/myorders`), Profile (`/profile`) & Support (`/contact`)**
   - **My Orders**: Newest-first order history, `All / Active / Delivered` tabs, 3-step live progress tracker (`Food Processing` → `Out for delivery` → `Delivered`), expandable receipts, and **1-Click Reorder**
   - **Customer Profile**: Editable personal details, dietary preference, saved delivery address/note, and profile photo upload/removal synced across the Navbar
   - **Help & Support Center**: Daily kitchen hours indicator (`7:00 AM – 11:30 PM`), dynamic topic-specific request forms (`TMT-...` Ticket IDs), live **My Support Tickets** tracker, and filterable FAQs

---

### 👨‍💼 Admin Operations Console (`admin/`)

- **JWT-Protected Admin Sign-In**: Authenticated via `POST /api/user/admin-login` (`ADMIN_EMAIL` / `ADMIN_PASSWORD` or MongoDB `role: "admin"` accounts)
- **Operations Dashboard (`/`)**: Live KPI summary (`Total Revenue`, `Active Orders`, `Menu Catalog`, `Support Tickets`), recent order queue with inline status controls, and quick navigation shortcuts
- **Order Dispatch (`/orders`)**: Search by order ID/customer/dish, filter by delivery status, inspect Stripe payment status, promo badges, cooking notes, and update delivery stages
- **Menu Catalog (`/list` & `/add`)**: Filter by `16` cuisines and `Veg / Non-Veg`, add new dishes with images/flavour tags, edit dish details and replace dish images inline, and delete with 2-step confirmation
- **Support Tickets (`/tickets`)**: Manage incoming customer tickets from `/contact` (`Open` → `In Progress` → `Resolved`)
- **Admin Profile (`/profile`)**: Update kitchen hub details, contact info, and admin avatar from the Navbar dropdown

---

## 🔒 Security & Engineering Highlights

- **Server-Side Pricing Authority**: `POST /api/order/place` computes item prices directly from MongoDB `foodModel` records instead of trusting client-submitted totals.
- **Stripe Session Verification**: `POST /api/order/verify` verifies `session.payment_status === "paid"` with Stripe before marking orders paid or clearing `cartData` (preserving carts if checkout is cancelled).
- **Protected Admin Endpoints**: `adminAuth` middleware guards all dish mutations (`/api/food/add|update|remove`), all-order queries/updates (`/api/order/list|status`), and support ticket management (`/api/contact/list|status`).
- **Expiring Auth & Passwords**: `bcrypt`-hashed credentials, `7d` JWT tokens, and hashed 6-digit password reset OTPs with expiration checks.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend & Admin** | React (`18` / `19`), Vite, React Router DOM, Axios, React Toastify, Custom Responsive CSS |
| **Backend API** | Node.js, Express `5` (ES Modules), Multer (`backend/uploads/`) |
| **Database** | MongoDB Atlas, Mongoose `9` |
| **Auth & Security** | JWT (`jsonwebtoken`), `bcrypt`, Google OAuth (`tokeninfo` verification), `validator` |
| **Payments** | Stripe Checkout & Coupons API |
| **Hosting** | Render (Frontend, Admin, Backend) |

---

## 🔌 API Reference (`backend/`)

| Group | Endpoints & Access |
| :--- | :--- |
| **Auth & Profile (`/api/user`)** | `POST /register`, `POST /login`, `POST /admin-login`, `POST /google-login`, `POST /forgot-password`, `POST /reset-password`, `GET /profile` *(User JWT)*, `PUT /profile` *(User JWT)* |
| **Menu (`/api/food`)** | `GET /list` *(Public)*, `POST /add` *(Admin JWT)*, `POST /update` *(Admin JWT)*, `POST /remove` *(Admin JWT)* |
| **Cart (`/api/cart`)** | `POST /get` *(User JWT)*, `POST /add` *(User JWT)*, `POST /remove` *(User JWT)* |
| **Orders (`/api/order`)** | `POST /place` *(User JWT)*, `POST /verify`, `POST /userorders` *(User JWT)*, `GET /list` *(Admin JWT)*, `POST /status` *(Admin JWT)* |
| **Support (`/api/contact`)** | `POST /submit`, `GET /my-tickets` *(User JWT)*, `GET /list` *(Admin JWT)*, `POST /status` *(Admin JWT)* |

---

## 📂 Project Structure

```text
Food-Delivery/
├── admin/           # Admin Operations Console (React + Vite)
├── backend/         # Express API, Controllers, Middleware, Models & Multer Uploads
├── frontend/        # Customer Ordering Portal (React + Vite)
├── .gitignore
└── README.md
```

---

## ⚙️ Local Setup

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/akhssm/Food-Delivery.git
cd Food-Delivery

cd backend && npm install
cd ../frontend && npm install
cd ../admin && npm install
```

### 2. Configure Environment Variables

#### `backend/.env`

```env
PORT=4000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
STRIPE_SECRET_KEY=your_stripe_secret_key
GOOGLE_CLIENT_ID=your_google_oauth_client_id
FRONTEND_URL=http://localhost:5173
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_admin_password
# Optional email delivery for password reset OTPs:
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=DineFlow <onboarding@resend.dev>
```

#### `frontend/.env`

```env
VITE_BACKEND_URL=http://localhost:4000
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

#### `admin/.env`

```env
VITE_BACKEND_URL=http://localhost:4000
VITE_FRONTEND_URL=http://localhost:5173
```

### 3. Run Locally

```bash
# Terminal 1 — Backend API (http://localhost:4000)
cd backend && npm run server

# Terminal 2 — Customer Portal (http://localhost:5173)
cd frontend && npm run dev

# Terminal 3 — Admin Console (http://localhost:5174)
cd admin && npm run dev
```

---

## 🗺️ Future Roadmap

- Persistent cloud object storage (Cloudinary / AWS S3) for uploaded dish & profile photos
- Live delivery partner GPS route tracking
- Customer dish reviews & favourites/wishlist
- Automated backend & E2E test suite

---

## 👨‍💻 Author

**Manda Akshay Kumar Reddy**

- GitHub: https://github.com/akhssm
- LinkedIn: https://www.linkedin.com/in/akshay-manda-b65757244/

---

## 📄 License

This project is licensed under the [MIT License](https://opensource.org/licenses/MIT).

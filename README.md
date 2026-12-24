# 🍅 Tomato — Full-Stack Food Delivery Application

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** food delivery platform featuring a login-gated Customer Storefront (`256` dishes across `16` cuisines), Stripe Checkout with promo codes, live order tracking, an interactive Help & Support Center, and a dedicated Admin Operations Console.

---

## 🚀 Live Deployments

- **Customer Storefront**: https://food-delivery-frontend-e9mi.onrender.com
- **Admin Dashboard**: https://food-delivery-admin-1p2f.onrender.com
- **Backend API**: https://food-delivery-backend-7ntt.onrender.com

---

## 🛠️ Tech Stack

- **Frontend & Admin**: React.js, Vite, React Router DOM, Axios, React Toastify, custom CSS (responsive Mobile / Tablet / Desktop layouts)
- **Backend**: Node.js, Express.js (ES Modules)
- **Database**: MongoDB Atlas & Mongoose
- **Authentication**: JWT (`jsonwebtoken`), `bcrypt`, Google Identity Services (`GOOGLE_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID`), 6-digit Email OTP password reset
- **Payments**: Stripe Checkout (`stripe`) with dynamic delivery fee & coupon support
- **Image Storage**: `multer` disk uploads (`backend/uploads/`) served via `/images`
- **Deployment**: Render

---

## ✨ Key Features & Pages

### 👤 Customer Portal (`frontend/`)

#### 1. Authentication & Login Gate (`/login`)
- Full-page, food-themed sign-in and sign-up flow required before accessing the storefront
- **Google Sign-In** integration (`VITE_GOOGLE_CLIENT_ID` + backend token verification)
- **Forgot Password / Reset Password** flow using a 6-digit expiring OTP (`10` minutes, optional Resend email delivery)

#### 2. Home Page (`/`)
- **Hero Showcase**: Live delivery badge, daily-rotating non-clickable **Popular right now** cuisine pills, `View Full Menu (256 Dishes)` CTA, and 4 platform stat tiles (`16` categories, `256+` dishes, `4.8 ★`, `25 min` ETA)
- **16-Category Strip & Quick Highlights**: Smooth horizontal cuisine selector that auto-centers active categories, plus 3-card quick highlights (`Explore` South Indian, `Try Now` Biryani, `Drinks` Beverages)
- **Top 4 Dishes per Category**: Displays top-selling dishes across all `16` categories (`8 Veg + 8 Non-Veg` on mixed cuisines; `16` pure-veg varieties/flavours on South Indian, Pure Veg, Deserts, Cake, and Beverages), complete with Veg/Non-Veg marks, `Bestseller`/`Popular` badges, prep-time estimates, inline `+ Add` / `− qty +` below descriptions, and a Dish Quick-View modal
- **Sticky Basket Bar & Interactive App Download Modal**: Live item/subtotal bar and interactive Google Play / App Store preview modal with QR & copyable link

#### 3. Complete Menu Page (`/menu`)
- **Menu Showcase Banner & Docked Toolbar**: Live matching dish count, `All / Pure Veg / Non-Veg` dietary pills, `Under $12` quick price filter, inline dish search, and `Sort` (`Top Selling`, `Highest Rated`, `Price: Low to High`, `Price: High to Low`)
- **16-Category Visual Cuisine Gallery**: Responsive `8×2` desktop / `4×4` tablet & mobile tiles with category images, unclipped titles, and live item counts
- **Inline Category Expansion & Empty Recovery**: Expand any category from Top `4` to all `16` varieties in place, plus one-click filter recovery when choosing incompatible filters

#### 4. Cart & Checkout (`/cart`, `/order`, `/verify`)
- **Cart (`/cart`)**: 3-step checkout progress bar, interactive dish cards (`− / + / Remove`), cooking/delivery note, eco-friendly skip-cutlery toggle, dynamic **Complete Your Meal** upsells (`Beverages` & `Deserts`), and working promo codes:
  - `TOMATO20` — `20%` off subtotal (up to `$6`)
  - `FREEDEL` — Waives the `$2.00` delivery fee
- **Checkout (`/order`)**: Auto-fills customer Name, Email, Phone, Delivery Address, and default Delivery Note from saved profile details, then creates a Stripe Checkout session matching cart promos & fees

#### 5. My Orders (`/myorders`)
- Newest-first order cards with `All / Active / Delivered` filter tabs and live `Total / In Progress / Delivered` stats
- Visual **3-step live progress tracker** (`Food Processing` → `Out for delivery` → `Delivered`) with `Track Order` sync timestamp
- Expandable **Itemized Receipt** & delivery address, **1-Click Reorder** directly to cart, and **Need Help?** shortcut

#### 6. Customer Profile (`/profile`)
- Customer showcase hero with live order/spend stats, avatar image, and editable **Customer Details** persisted to MongoDB:
  - Profile Photo upload / change / remove (`multer` → `backend/uploads/`, synced with Navbar avatar)
  - Full Name, Display Name, Email Address, Phone Number, Preferred Dietary Mode (`All`, `Pure Veg`, `Non-Veg`)
  - Default Delivery Address (`Street`, `City`, `State`, `Zip Code`, `Country`) and Default Delivery Note
- Floating 3-second auto-dismissing save toast notification

#### 7. Help & Support Center (`/contact`)
- Live kitchen/support online indicator based on daily hours (`7:00 AM – 11:30 PM`)
- Dynamic topic-tailored support form (`Order Issue`, `Payment & Refund`, `Delivery Update`, `Menu Feedback`, `Partnership / Other`) with MongoDB persistence and instant `TMT-...` Ticket IDs
- Live **My Support Tickets** history panel synced with Admin status updates, clickable phone/email channels, and topic-filtered FAQ accordion

---

### 👨‍💼 Admin Operations Console (`admin/`)

- **Default Dashboard (`/`)**: Replaces blank root routing with live KPI cards (`Total Revenue`, `Active Orders`, `Menu Catalog`, `Support Tickets`), a **Recent Orders Queue** with inline status dropdowns, and quick management shortcuts
- **Orders Management (`/orders`)**: Newest-first order cards with search (order ID, customer, dish), status filter tabs, Stripe payment & promo badges, and customer cooking/cutlery notes
- **Menu Catalog (`/list`)**: Live search, 16-category dropdown, `All / Veg / Non-Veg` filter pills, **Edit Dish** modal (edit name, category, price, flavour, Veg/Non-Veg, description, and **Change Dish Image**), and 2-step delete confirmation
- **Add New Dish (`/add`)**: Image upload preview, `Pure Veg / Non-Veg` toggle, Flavour/Specialty tag, 16 categories, price, and description
- **Customer Support Tickets (`/tickets`)**: View incoming customer tickets from `/contact` and update status (`Open` → `In Progress` → `Resolved`)
- **Admin Profile, Auth & Logout (`/profile`, Navbar Dropdown)**: JWT-authenticated Admin Sign-In (`ADMIN_EMAIL` / `ADMIN_PASSWORD`), dropdown menu under the Admin pill with editable Admin & Kitchen Hub details, Admin avatar upload, and protected admin APIs (`adminAuth` middleware)

---

## 🔌 Backend API Overview (`backend/`)

- **User (`/api/user`)**: `POST /register`, `POST /login`, `POST /admin-login`, `POST /google-login`, `POST /forgot-password`, `POST /reset-password`, `GET /profile`, `PUT /profile`
- **Food (`/api/food`)**: `GET /list`, `POST /add`, `POST /update`, `POST /remove`
- **Cart (`/api/cart`)**: `POST /get`, `POST /add`, `POST /remove`
- **Orders (`/api/order`)**: `POST /place`, `POST /verify`, `POST /userorders`, `GET /list`, `POST /status`
- **Support Tickets (`/api/contact`)**: `POST /submit`, `GET /my-tickets`, `GET /list`, `POST /status`

---

## 📂 Folder Structure

```text
Food-Delivery/
├── admin/           # Admin Operations Console (React + Vite)
├── backend/         # Express API Server, Mongoose Models & Multer Uploads
├── frontend/        # Customer Storefront (React + Vite)
├── .gitignore
└── README.md
```

---

## ⚙️ Local Setup

### 1. Clone Repository

```bash
git clone https://github.com/akhssm/Food-Delivery.git
cd Food-Delivery
```

### 2. Install Dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
cd ../admin && npm install
```

### 3. Configure Environment Variables

#### `backend/.env`

```env
PORT=4000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
STRIPE_SECRET_KEY=your_stripe_secret_key
GOOGLE_CLIENT_ID=your_google_oauth_client_id
FRONTEND_URL=http://localhost:5173
ADMIN_EMAIL=admin@tomato.com
ADMIN_PASSWORD=your_admin_password
# Optional email delivery for password reset OTPs:
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=Tomato <onboarding@resend.dev>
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

### 4. Run All Three Services Locally

```bash
# Terminal 1 — Backend (http://localhost:4000)
cd backend && npm run server

# Terminal 2 — Customer Frontend (http://localhost:5173)
cd frontend && npm run dev

# Terminal 3 — Admin Console (http://localhost:5174)
cd admin && npm run dev
```

---

## 🚀 Future Enhancements

- Live delivery partner GPS / Google Maps route tracking
- Dish ratings & written customer reviews
- Favourites / Wishlist for dishes
- Multi-language support & Dark Mode toggle

---

## 👨‍💻 Author

**Manda Akshay Kumar Reddy**

- GitHub: https://github.com/akhssm
- LinkedIn: https://www.linkedin.com/in/akshay-manda-b65757244/

---

## 📄 License

This project is licensed under the MIT License.

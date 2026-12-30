# Kalakriti — Handmade Cultural Heritage Marketplace (MERN / MongoDB)

**Kalakriti** is a full-stack web marketplace for buying and selling authentic handmade crafts that celebrate India's living heritage (Madhubani folk art, Banarasi handloom silk, Jaipur blue pottery, Bastar Dhokra brassware, Kutch terracotta, and Channapatna lacquerware).

## Tech Stack
- **Frontend**: React 19, Vite, React Router, Lucide Icons
- **Backend**: Node.js, Express 5, Mongoose (MongoDB), JWT + `bcryptjs`, Multer
- **Database**: MongoDB (Local `mongod` or MongoDB Atlas)

## Features
- **User Authentication (JWT + bcrypt)**: Register or sign in as a **Buyer & Collector** or an **Artisan Seller**, plus one-click demo accounts (`ananya@kalakriti.in` / `meera@kalakriti.in`, password `kalakriti123`).
- **Curated Heritage Gallery**: Filter by craft category, regional heritage cluster, search keywords, sort by price, inspect cultural stories & materials, and save favorites to your wishlist.
- **Artisan Studio (`Sell Craft`)**: Buyers can activate Artisan Studio in one click; Artisans can publish handmade items (with image upload or curated artwork presets), edit/delete listings, and update incoming order statuses.
- **Craft Basket & Atomic Checkout**: Persistent shopping basket with atomic MongoDB stock updates and order tracking (`My Orders`).

## Run Locally

### 1. Configure MongoDB Connection
Edit `kalakriti/backend/.env` and set `MONGODB_URI` to either your local MongoDB server or your **MongoDB Atlas** connection string:
```env
PORT=5050
MONGODB_URI=mongodb://127.0.0.1:27017/kalakriti
# Or MongoDB Atlas:
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/kalakriti?retryWrites=true&w=majority
JWT_SECRET=kalakriti-heritage-craft-secret-2026
```

### 2. Start the Backend API (`http://localhost:5050`)
```bash
cd kalakriti/backend
npm install
npm run dev
```

### 3. Start the Frontend App (`http://localhost:5173`)
```bash
cd kalakriti/frontend
npm install
npm run dev
```

# 🚀 Quick Start Guide - Database Integration

## 📦 Step-by-Step Setup

### 1. Install MongoDB

**Option A: MongoDB Atlas (Cloud - Recommended)**
```bash
# 1. Go to https://www.mongodb.com/cloud/atlas
# 2. Create free account
# 3. Create cluster
# 4. Get connection string
# 5. Update server/.env with your connection string
```

**Option B: Local MongoDB**
```bash
# Windows: Download from https://www.mongodb.com/try/download/community
# macOS: brew install mongodb-community && brew services start mongodb-community
# Ubuntu: sudo apt-get install mongodb && sudo systemctl start mongodb
```

### 2. Install Dependencies & Seed Database

```bash
# Install backend dependencies
cd server
npm install

# Seed database with sample data
npm run seed
```

### 3. Start Backend Server

```bash
# Development mode
npm run dev

# Or production mode
npm start
```

Server should be running on `http://localhost:5000`

### 4. Update Frontend Environment

Create `.env` in root directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Run Frontend

```bash
# From root directory
npm run dev
```

### 6. Access Admin Panel

Navigate to: `http://localhost:5173/admin` (or your frontend URL + `/admin`)

---

## 🎯 What You Can Do Now

### ✅ Add New Credit Cards
1. Go to Admin Panel
2. Click "Add New Card"
3. Fill in the form
4. Click "Save Card"

### ✅ Edit Existing Cards
1. Find card in the list
2. Click Edit icon (✏️)
3. Update details
4. Click "Save Card"

### ✅ Delete Cards
1. Find card in the list
2. Click Delete icon (🗑️)
3. Confirm deletion

---

## 📡 API Endpoints Available

```
GET    /api/cards              - Get all cards (with filters)
GET    /api/cards/:id          - Get single card by ID
GET    /api/cards/slug/:slug   - Get card by slug
POST   /api/cards              - Create new card
PUT    /api/cards/:id          - Update card
DELETE /api/cards/:id          - Delete card
GET    /api/categories         - Get all categories
GET    /api/banks              - Get all banks
GET    /api/banks/:bankSlug    - Get cards by bank
```

---

## 🔧 Quick Commands

```bash
# Install everything and start backend
cd server && npm install && npm run dev

# Seed database
cd server && npm run seed

# Start both frontend and backend together (from root)
npm run dev:all
```

---

## 🐛 Troubleshooting

**MongoDB Connection Error:**
```bash
# Check if MongoDB is running
mongosh --eval "db.version()"

# Start MongoDB
sudo systemctl start mongodb  # Linux
brew services start mongodb-community  # macOS
```

**Port Already in Use:**
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
```

**CORS Error:**
- Make sure `cors()` middleware is enabled in `server/index.js`
- Check that `VITE_API_URL` matches your backend URL

---

## 📝 Next Steps

1. ✅ Set up MongoDB
2. ✅ Seed database
3. ✅ Start backend server
4. ✅ Update frontend to use API
5. 🔜 Add authentication to admin panel
6. 🔜 Add image upload for cards
7. 🔜 Create bulk import from CSV
8. 🔜 Add user reviews system

---

**Need help?** Check `DATABASE_SETUP.md` for detailed instructions!

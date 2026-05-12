# 🗄️ Database Setup Guide for CreditCardHunt.in

This guide will help you set up a MongoDB database to dynamically manage credit card listings.

---

## 📋 Prerequisites

1. **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
2. **MongoDB** - Choose one option below

---

## Option 1: MongoDB Atlas (Cloud - Recommended for Production)

### Step 1: Create MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Create a new cluster (Free tier M0 is sufficient)

### Step 2: Get Your Connection String

1. Click "Connect" → "Connect your application"
2. Copy the connection string (looks like):
   ```
   mongodb+srv://username:password@cluster.mongodb.net/creditcardhunt?retryWrites=true&w=majority
   ```

### Step 3: Update Environment Variables

Edit `server/.env`:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/creditcardhunt?retryWrites=true&w=majority
```

---

## Option 2: MongoDB Local (Development Only)

### Step 1: Install MongoDB

**Windows:**
1. Download MongoDB Community Server from [MongoDB.com](https://www.mongodb.com/try/download/community)
2. Install with default settings

**macOS (Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Ubuntu/Debian:**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

### Step 2: Verify Installation

```bash
mongosh
# Should connect without errors
```

### Step 3: Update Environment Variables

Edit `server/.env`:

```env
MONGODB_URI=mongodb://localhost:27017/creditcardhunt
```

---

## 🚀 Setup & Run

### Step 1: Install Backend Dependencies

```bash
cd server
npm install
```

### Step 2: Seed the Database (Optional)

This populates your database with sample credit card data:

```bash
npm run seed
```

You should see:
```
✅ Connected to MongoDB
🎉 Seeded 2 cards successfully!
```

### Step 3: Start the Backend Server

```bash
# Development mode (auto-restart on changes)
npm run dev

# Production mode
npm start
```

You should see:
```
✅ Connected to MongoDB
🚀 Server running on http://localhost:5000
```

---

## 🔌 Connect Frontend to Backend

### Update Frontend Environment

Create `.env` in the root directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### Update Your Components

Replace static data with API calls:

**Example: CardsListPage.tsx**

```tsx
import { useFilteredCards } from '../services/useCards';

function CardsListPage() {
  const { cards, loading, error, refetch } = useFilteredCards({
    category: selectedCategory,
    bank: selectedBank,
    search: searchQuery,
    sortBy: sortBy,
  });

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {cards.map(card => (
        <CreditCardCard key={card.id} card={card} />
      ))}
    </div>
  );
}
```

---

## 📊 API Endpoints

### Cards

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cards` | Get all cards (with filters) |
| GET | `/api/cards/:id` | Get single card by ID |
| GET | `/api/cards/slug/:slug` | Get card by slug |
| POST | `/api/cards` | Create new card (admin) |
| PUT | `/api/cards/:id` | Update card (admin) |
| DELETE | `/api/cards/:id` | Delete card (admin) |

### Categories

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | Get all categories with counts |

### Banks

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/banks` | Get all banks with counts |
| GET | `/api/banks/:bankSlug` | Get cards by bank |

---

## 🧪 Test the API

### Using cURL

```bash
# Get all cards
curl http://localhost:5000/api/cards

# Get cards by category
curl "http://localhost:5000/api/cards?category=Travel"

# Search cards
curl "http://localhost:5000/api/cards?search=HDFC"

# Get specific card
curl http://localhost:5000/api/cards/slug/hdfc-infinia-credit-card
```

### Using Postman

1. Import the API endpoints
2. Test GET, POST, PUT, DELETE methods
3. Check response format

---

## 🛠️ Admin Panel (Future Enhancement)

You can create a simple admin panel to:

1. **Add new credit cards** - Form to input all card details
2. **Edit existing cards** - Update fees, benefits, ratings
3. **Delete cards** - Remove discontinued cards
4. **Bulk upload** - Import cards from CSV/Excel

**Suggested tech stack:**
- Frontend: React + Formik + Yup
- Authentication: JWT tokens
- Authorization: Admin role-based access

---

## 🔐 Security Best Practices

1. **Environment Variables**: Never commit `.env` files to Git
2. **Database Credentials**: Use MongoDB Atlas for production
3. **API Authentication**: Add JWT authentication for admin routes
4. **Rate Limiting**: Use `express-rate-limit` to prevent abuse
5. **Input Validation**: Validate all inputs on the backend

---

## 📱 Deploy to Production

### Backend Deployment (Railway/Render/Heroku)

1. Push code to GitHub
2. Connect repository to Railway/Render
3. Add environment variables in dashboard
4. Deploy

### Frontend Deployment (Vercel/Netlify)

1. Set `VITE_API_URL` to your backend URL
2. Deploy as usual

---

## 🐛 Troubleshooting

### MongoDB Connection Error

```
MongooseServerSelectionError: connect ECONNREFUSED
```

**Solution:** Make sure MongoDB is running:
```bash
# Check if MongoDB is running
mongosh --eval "db.version()"

# Start MongoDB service
sudo systemctl start mongodb
```

### CORS Error

```
Access to fetch at 'http://localhost:5000' has been blocked by CORS policy
```

**Solution:** Ensure `cors()` middleware is enabled in `server/index.js`

### Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solution:** Change PORT in `.env` or kill the process:
```bash
# Find process using port 5000
lsof -ti:5000 | xargs kill -9
```

---

## 📚 Next Steps

1. ✅ Set up MongoDB (local or Atlas)
2. ✅ Install backend dependencies
3. ✅ Seed the database
4. ✅ Start the backend server
5. ✅ Update frontend to use API calls
6. 🔜 Build admin panel for content management
7. 🔜 Add user authentication
8. 🔜 Implement search and filters
9. 🔜 Add image upload for card images

---

## 🆘 Need Help?

- **MongoDB Docs**: [https://docs.mongodb.com](https://docs.mongodb.com)
- **Mongoose Docs**: [https://mongoosejs.com](https://mongoosejs.com)
- **Express Docs**: [https://expressjs.com](https://expressjs.com)

---

## 💡 Pro Tips

1. **Backup your database regularly**
2. **Use MongoDB Atlas for production** (free tier is generous)
3. **Add indexes** for frequently queried fields
4. **Monitor database performance** using MongoDB Compass
5. **Use environment variables** for all sensitive data

---

**Ready to go!** 🚀 Your website now has a dynamic database backend!

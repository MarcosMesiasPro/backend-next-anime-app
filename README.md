# AnimeNext — Backend API

REST API for AnimeNext, a full-stack anime platform. Built with **Node.js + Express + MongoDB**.

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (ESM) |
| Framework | Express 4.21 |
| Database | MongoDB + Mongoose 8 |
| Auth | JWT (7d expiry) + bcryptjs (salt 12) |
| Security | Helmet, CORS, express-mongo-sanitize, xss |
| Rate Limiting | express-rate-limit |
| Validation | express-validator |
| Logging | Morgan (dev only) |

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # register, login, getMe
│   │   ├── userController.js    # profile, updateProfile, changePassword
│   │   ├── favoriteController.js # getFavorites, add, remove, check
│   │   ├── commentController.js  # CRUD + likes + replies
│   │   ├── followController.js   # follow/unfollow, following list, likes stats
│   │   └── adminController.js    # users CRUD, comments, stats
│   ├── middleware/
│   │   ├── auth.js              # protect, adminOnly, generateToken
│   │   ├── rateLimiter.js       # apiLimiter, authLimiter, commentLimiter
│   │   ├── errorHandler.js      # global error handler
│   │   └── sanitize.js          # recursive XSS sanitization
│   ├── models/
│   │   ├── User.js              # User schema with favorites embedded
│   │   └── Comment.js           # Comment schema with replies (parentId)
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── favoriteRoutes.js
│   │   ├── commentRoutes.js
│   │   └── adminRoutes.js
│   ├── app.js                   # Express app setup
│   └── server.js                # Entry point
├── scripts/
│   └── make-admin.js            # CLI: promote user to admin
├── .env.example
└── package.json
```

## API Endpoints

### Auth — `/api/auth`
| Method | Route | Description |
|---|---|---|
| POST | `/register` | Register new user |
| POST | `/login` | Login, returns JWT |
| GET | `/me` | Get current user (protected) |

### Users — `/api/users`
| Method | Route | Description |
|---|---|---|
| GET | `/following` | Get my following list (protected) |
| GET | `/stats/likes` | Likes given & received (protected) |
| GET | `/:id` | Get public user profile |
| PUT | `/profile` | Update profile (protected) |
| PUT | `/password` | Change password (protected) |
| POST | `/:id/follow` | Follow/unfollow toggle (protected) |
| GET | `/:id/follow/check` | Check if following user (protected) |

### Favorites — `/api/favorites`
| Method | Route | Description |
|---|---|---|
| GET | `/` | Get my favorites (protected) |
| POST | `/` | Add anime to favorites (protected) |
| DELETE | `/:animeId` | Remove from favorites (protected) |
| GET | `/check/:animeId` | Check if anime is favorited (protected) |

### Comments — `/api/comments`
| Method | Route | Description |
|---|---|---|
| GET | `/:animeId` | Get comments with replies (paginated) |
| POST | `/:animeId` | Post comment or reply (protected) |
| PUT | `/:id` | Edit own comment (protected) |
| DELETE | `/:id` | Delete comment (owner or admin) |
| POST | `/:id/like` | Toggle like on comment (protected) |

### Admin — `/api/admin`
| Method | Route | Description |
|---|---|---|
| GET | `/stats` | Platform stats |
| GET | `/users` | List all users (search + pagination) |
| POST | `/users` | Create user |
| PUT | `/users/:id` | Update user |
| DELETE | `/users/:id` | Delete user + comments |
| POST | `/users/:id/block` | Toggle block user |
| GET | `/comments` | List all comments |
| DELETE | `/comments/:id` | Delete any comment |

## Data Models

### User
```js
{
  username: String,       // unique, 3-30 chars, alphanumeric + _
  email: String,          // unique, lowercase
  password: String,       // bcrypt hashed, select: false
  avatar: String,         // URL
  bio: String,            // max 200 chars
  role: 'user' | 'admin',
  isBlocked: Boolean,
  favoriteAnimes: [{ animeId, title, coverImage, format, status, averageScore, addedAt }],
  following: [ObjectId],  // refs to User
  createdAt, updatedAt
}
```

### Comment
```js
{
  animeId: Number,        // AniList anime ID
  user: ObjectId,         // ref to User
  content: String,        // 1-1000 chars
  likes: [ObjectId],      // refs to User
  parentId: ObjectId,     // ref to Comment (null = top-level)
  isDeleted: Boolean,     // soft delete
  createdAt, updatedAt
}
// Virtual: likesCount
```

## Security

- **Helmet** — HTTP security headers
- **CORS** — restricted to `FRONTEND_URL`
- **Rate limiting**:
  - Auth routes: 10 requests / 15 min (skip successful)
  - Comments: 5 requests / min
  - Global API: 200 requests / 15 min
- **express-mongo-sanitize** — prevents MongoDB operator injection
- **xss** — recursive sanitization of all body/query/params
- **JWT** — 7-day expiry, blocked users are rejected on every request

## Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Installation

```bash
# Clone and install
git clone https://github.com/marcosmesias/backend-next-anime-app
cd backend-next-anime-app
npm install

# Configure environment
cp .env.example .env
# Edit .env with your values

# Run in development
npm run dev

# Run in production
npm start
```

### Environment Variables

```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/animenext
JWT_SECRET=your_super_secret_key_here
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## Make a User Admin

```bash
node scripts/make-admin.js your@email.com
```

Then log out and back in — the new JWT will include the admin role, and the Admin dashboard will appear in the navbar.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Development server with nodemon |
| `npm start` | Production server |
| `node scripts/make-admin.js <email>` | Promote user to admin |

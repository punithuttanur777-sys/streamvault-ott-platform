# StreamVault — Netflix-Style Movie Streaming Platform

A full-stack, production-style movie streaming web app with authentication, a separate user database, and TMDB-powered movie browsing.

---

## Quick start (run the app)

1. **Backend** (terminal 1):
   ```bash
   cd backend
   npm install
   npm start
   ```
   Expect: `Server running on http://localhost:8000`

2. **Frontend** (terminal 2):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open **http://localhost:5173** in your browser.

3. **Optional:** Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`. Without MongoDB, register/login still work (in-memory). Without `VITE_TMDB_API_KEY`, movie rows are empty but the app runs.

---

## Project Structure

```
Movie Platform/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── config/          # DB connection
│   │   ├── controllers/     # Auth logic
│   │   ├── middleware/      # JWT auth
│   │   ├── models/          # User (Mongoose)
│   │   ├── routes/          # Auth routes
│   │   ├── utils/           # Validation
│   │   └── index.js         # Entry point
│   ├── .env.example
│   └── package.json
├── frontend/                # React + Vite + Tailwind
│   ├── src/
│   │   ├── components/      # Navbar, Hero, MovieRow, etc.
│   │   ├── context/         # AuthContext
│   │   ├── pages/           # Landing, Register, Login, Browse, Details
│   │   ├── services/        # API + TMDB client
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── database/
│   └── schema.md           # User DB schema
└── README.md
```

---

## Prerequisites

- **Node.js** 18+
- **MongoDB** (local or Atlas) for user data
- **TMDB API key** (free at [themoviedb.org](https://www.themoviedb.org/settings/api))

---

## 1) Environment Configuration

### Backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=8000
MONGODB_URI=mongodb://localhost:27017/movie-platform
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

### Frontend

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
VITE_TMDB_API_KEY=your_tmdb_api_key_here
```

**Getting a TMDB API key:**

1. Go to [https://www.themoviedb.org/signup](https://www.themoviedb.org/signup) and create an account.
2. Open [API Settings](https://www.themoviedb.org/settings/api).
3. Create an API key (type: “Developer”) and copy it into `VITE_TMDB_API_KEY`.

---

## 2) Database Setup

- **MongoDB**: Ensure MongoDB is running (e.g. `mongod` locally or use MongoDB Atlas).
- User collection is created automatically when the first user registers; see `database/schema.md` for the schema.

---

## 3) Install Dependencies & Run

### Backend

```bash
cd backend
npm install
npm start
```

Server runs at **http://localhost:8000** (or the `PORT` in `backend/.env`). It starts even if MongoDB is unreachable; login/register then use an in-memory store. See `backend/SETUP.md` for MongoDB Atlas IP whitelist or local MongoDB.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at **http://localhost:5173**. The dev server proxies `/api` to the backend (port 8000). If `VITE_TMDB_API_KEY` is not set, movie rows load empty but the app still runs.

---

## 4) API Integration (TMDB)

- Movie data is fetched **from the browser** using the TMDB REST API and your `VITE_TMDB_API_KEY`.
- Endpoints used: `trending`, `movie/popular`, `movie/top_rated`, `movie/now_playing`, `movie/:id` (with `videos,credits`).
- Base URL: `https://api.themoviedb.org/3`.
- Images: `https://image.tmdb.org/t/p/` (e.g. `w500`, `original`).

---

## 5) Features

- **Landing page** with Login / Register.
- **Registration**: username, email, password, optional phone; **Unique User ID** (UUID) auto-generated.
- **Login**: username or email + password; optional “Remember me” (longer-lived JWT).
- **Auth**: JWT; protected routes; logout.
- **User DB**: MongoDB, bcrypt password hashing, no plain-text passwords.
- **Movie homepage**: hero banner, horizontal rows (Trending, Popular, Top Rated, Now Playing), loading skeletons.
- **Movie details page**: poster, backdrop, overview, cast, director, trailer link.
- **UI**: Dark theme, glassmorphism, responsive, modern typography (Outfit).

---

## 6) API Endpoints (Backend)

| Method | Endpoint           | Auth   | Description        |
|--------|--------------------|--------|--------------------|
| POST   | /api/auth/register | No     | Register user      |
| POST   | /api/auth/login    | No     | Login              |
| GET    | /api/auth/me       | Bearer | Current user       |
| POST   | /api/auth/logout   | No     | Logout (client drop token) |
| GET    | /api/health        | No     | Health check       |

---

## Production Notes

- Set a strong `JWT_SECRET` and never commit `.env`.
- Use HTTPS and set `FRONTEND_URL` to your frontend origin.
- For production build: `cd frontend && npm run build` and serve the `dist` folder.

---

## License

For portfolio/educational use.

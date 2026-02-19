# Backend setup

## "Database unavailable" – two ways to fix it

### Option A: Use MongoDB Atlas (cloud)

Your IP must be allowed in Atlas. Do this once:

1. Open [MongoDB Atlas](https://cloud.mongodb.com) → your project.
2. Go to **Network Access** (left sidebar under "Security").
3. Click **Add IP Address**.
4. Click **Add Current IP Address** → **Confirm** (or use **Allow Access from Anywhere** `0.0.0.0/0` for dev only).
5. Wait 1–2 minutes.

The backend **auto-retries** the connection every 10 seconds. You do **not** need to restart. Once Atlas allows your IP, you’ll see `MongoDB connected: cluster0....` in the terminal and register/login will work.

### Option B: Use MongoDB locally (no Atlas, no whitelist)

If you have MongoDB installed on your machine:

1. In `backend/.env`, set:
   ```env
   MONGODB_URI=mongodb://localhost:27017/movie-platform
   ```
2. Start MongoDB (e.g. `mongod` or via Windows Service).
3. Restart the backend: `npm start`.

No IP whitelist needed. Good for development.

---

**Check status:** Open `http://localhost:8000/api/health` in the browser. If `dbConnected` is `true`, the database is ready.

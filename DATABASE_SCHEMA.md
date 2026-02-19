# Database Schema — User Database

The application uses a **separate user database** (MongoDB). Movie data is not stored in the database; it is fetched from the TMDB API.

## MongoDB: `users` collection

Managed by Mongoose model `User` in `backend/src/models/User.js`.

| Field       | Type   | Required | Unique | Index | Description |
|------------|--------|----------|--------|-------|-------------|
| `_id`      | ObjectId | Auto   | Yes    | Yes   | MongoDB default primary key |
| `uid`      | String | Yes      | Yes    | Yes   | Application-level unique user ID (UUID v4), auto-generated on registration |
| `username` | String | Yes      | No     | -     | 2–50 characters, trimmed |
| `email`    | String | Yes      | Yes    | Yes   | Lowercase, trimmed |
| `password` | String | Yes      | No     | -     | Bcrypt hash; never returned in API responses (`select: false`) |
| `phone`    | String | No       | No     | -     | Optional, trimmed |
| `created_at` | Date  | Yes      | No     | -     | Default: `Date.now` |

## Security

- **Passwords**: Hashed with **bcrypt** (12 salt rounds) in a `pre('save')` hook. Never stored in plain text.
- **Verification**: Login uses `user.comparePassword(candidatePassword)` which calls `bcrypt.compare()`.
- **Duplicate accounts**: Registration checks existing `email` and `username` before create; schema enforces unique `email` and `uid`.

## MySQL Alternative

If you prefer MySQL, you can create a equivalent table:

```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  uid VARCHAR(36) NOT NULL UNIQUE,
  username VARCHAR(50) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(50) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX idx_users_email ON users(email);
CREATE UNIQUE INDEX idx_users_uid ON users(uid);
```

You would then replace Mongoose with a MySQL client (e.g. `mysql2`) and implement the same hashing and validation logic in your auth controller.

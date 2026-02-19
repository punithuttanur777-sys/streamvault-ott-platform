# User Database Schema

This project uses **MongoDB** for the user database (separate from movie data, which comes from TMDB API).

## User collection (via Mongoose)

| Field       | Type     | Required | Unique | Notes                          |
|------------|----------|----------|--------|--------------------------------|
| uid        | String   | Yes      | Yes    | Auto-generated UUID (primary)  |
| username   | String   | Yes      | No*    | 2–32 chars                     |
| email      | String   | Yes      | Yes    | Stored lowercase               |
| password   | String   | Yes      | -      | Bcrypt hashed, never plain text|
| phone      | String   | No       | -      | Optional                       |
| createdAt  | Date     | Auto     | -      | Set by Mongoose timestamps     |
| updatedAt  | Date     | Auto     | -      | Set by Mongoose timestamps     |

*Application logic enforces unique username on registration.

## Security

- Passwords are hashed with **bcrypt** (cost factor 12) before save.
- Login verification uses **hash comparison** only (no reversible decoding).
- Passwords are not returned in API responses (`select: false` on password field).

## MongoDB connection

Set `MONGODB_URI` in backend `.env`, e.g.:

```
MONGODB_URI=mongodb://localhost:27017/movie_platform_users
```

No manual table creation is required; Mongoose creates the collection on first use.

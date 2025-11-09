# JWT Auth (access + refresh) — backend

This project provides a JWT-based authentication flow with access and refresh tokens using MongoDB / Mongoose for persistence.

Endpoints (mounted under `/api/auth`):

- POST /register { fullname, email, password, credits? } -> { user, accessToken, refreshToken }
- POST /login { email, password } -> { user, accessToken, refreshToken }
- POST /refresh { refreshToken } -> { accessToken, refreshToken }
- POST /logout { refreshToken } -> { message }
- GET /me (Authorization: Bearer <accessToken>) -> { user }

Quick start

1. Ensure you have a running MongoDB instance (local or Atlas). You can set `MONGO_URI` in `.env` to point to your database. Example local URI: `mongodb://127.0.0.1:27017/hackcbs8`.

2. Install dependencies:

```powershell
npm install
```

3. (Optional) Create a `.env` file with secrets and DB URI:

```
JWT_SECRET=your_access_secret
REFRESH_SECRET=your_refresh_secret
ACCESS_EXPIRES=15m
REFRESH_EXPIRES=7d
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/hackcbs8
```

4. Start server:

```powershell
npm start
```

Notes
- This implementation uses MongoDB (via Mongoose) for user persistence. Refresh tokens are stored per-user and are rotated on use. Old refresh tokens are removed when a new one is issued.
- For production, secure your secrets, run behind HTTPS, and consider storing refresh tokens in httpOnly cookies to mitigate XSS risks.
 gf# JWT Auth (access + refresh) — backend

This project provides a simple JWT-based authentication flow with refresh tokens using a small file-backed user store (data/users.json).

Endpoints (mounted under `/api/auth`):

- POST /register { fullname, email, password, credits? } -> { user, accessToken, refreshToken }
- POST /login { email, password } -> { user, accessToken, refreshToken }
- POST /refresh { refreshToken } -> { accessToken, refreshToken }
- POST /logout { refreshToken } -> { message }
- GET /me (Authorization: Bearer <accessToken>) -> { user }

Quick start

1. Install dependencies:

```powershell
npm install
```

2. (Optional) Create a `.env` file with secrets:

```
JWT_SECRET=your_access_secret
REFRESH_SECRET=your_refresh_secret
ACCESS_EXPIRES=15m
REFRESH_EXPIRES=7d
PORT=3000
```

3. Start server:

```powershell
npm start
```

Notes
- This implementation uses a simple JSON file as a user store to keep the example dependency-free. For production, replace `models/user.model.js` with a proper database model (MongoDB, Postgres, etc.).
- Refresh tokens are rotated on use. Old refresh tokens are removed when a new one is issued.

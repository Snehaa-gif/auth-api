# Auth API: Authentication and Authorization with Bearer Tokens

User registration, login and a protected route using **JWT Bearer tokens**, built with **Node.js**, **Express.js** and **Mongoose (MongoDB)** following the **MVC** pattern.

- **Live API:** https://auth-api-11cv.onrender.com (the free server sleeps when idle, so the first request can take up to a minute)
- **Postman documentation:** [`postman/Auth-API.postman_collection.json`](postman/Auth-API.postman_collection.json)

## Endpoints

| Method | Endpoint | Auth | What it does |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | none | Create an account. The password is hashed before saving |
| POST | `/api/auth/login` | none | Check email and password, return a JWT |
| GET | `/api/auth/me` | **Bearer token** | Return the logged-in user's information |

## How it works

1. **Register:** `POST /api/auth/register` with `username`, `email` and `password`. The password is hashed with **bcrypt** in the User model before it is saved, and it is never returned in any response.
2. **Login:** `POST /api/auth/login` with `email` and `password`. If they match, the API returns a signed **JWT** (valid for 1 hour).
3. **Use the token:** send it in the header `Authorization: Bearer <token>`.
4. **Protected route:** the `protect` middleware reads the header, verifies and decodes the token, and attaches the user to `req.user`. `GET /api/auth/me` then returns that user.

## Sample requests and responses

**Register:** `POST /api/auth/register`

```json
{ "username": "sneha_dev", "email": "sneha@example.com", "password": "secret123" }
```

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": { "_id": "6b101d28a3bf85dc4fb7af3a", "username": "sneha_dev", "email": "sneha@example.com", "createdAt": "...", "updatedAt": "..." }
}
```

**Login:** `POST /api/auth/login`

```json
{ "email": "sneha@example.com", "password": "secret123" }
```

```json
{ "success": true, "message": "Login successful", "token": "eyJhbGciOiJIUzI1NiIs...", "tokenType": "Bearer", "expiresIn": "1h" }
```

**Get my info:** `GET /api/auth/me` with header `Authorization: Bearer eyJhbGciOiJIUzI1NiIs...`

```json
{ "success": true, "data": { "_id": "6b101d28a3bf85dc4fb7af3a", "username": "sneha_dev", "email": "sneha@example.com", "createdAt": "...", "updatedAt": "..." } }
```

Every endpoint's success and error responses are in the Postman collection.

## Validation and error handling

| Status | When |
| --- | --- |
| 400 | Validation failed (all problems listed in `errors`), missing email or password, broken JSON |
| 401 | Wrong email or password (same message for both, so registered emails can't be discovered); missing, invalid or expired token |
| 409 | Username or email already registered |
| 500 | Unexpected server error |

Rules: `username` 3-30 letters, numbers or underscores; `email` must be valid; `password` at least 6 characters.

## Project structure (MVC)

```
auth-api/
├── config/db.js                    # MongoDB connection
├── models/User.js                  # Model: schema, validation, password hashing
├── controllers/authController.js   # Controller: register, login, getMe
├── routes/authRoutes.js            # URLs -> controller functions
├── middleware/authMiddleware.js    # Verifies the Bearer token (protect)
├── middleware/errorHandler.js      # 404 and error responses
├── views/index.html                # View: home page listing the endpoints
├── postman/                        # Postman collection (API docs)
├── app.js                          # Express app setup
└── server.js                       # Entry point
```

## Run locally

```bash
git clone https://github.com/Snehaa-gif/auth-api.git
cd auth-api
npm install
cp .env.example .env    # add your MONGODB_URI and a long random JWT_SECRET
npm start               # http://localhost:5000
```

Import `postman/Auth-API.postman_collection.json` into Postman, then run Register, Login and Get My Info. Login stores the token for you.

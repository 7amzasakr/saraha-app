# Saraha App API

A REST API for an anonymous messaging app (Saraha-style). Users can receive anonymous messages, and the recipient can optionally **request the sender's identity** — if the sender accepts, a private conversation opens between them.

**Live API:** `https://YOUR-APP.vercel.app`
**Postman Collection:** [`Saraha-App.postman_collection.json`](./Saraha-App.postman_collection.json)

---

## Features

- **Auth:** signup with email OTP confirmation, login (email or username), Google sign-in, refresh tokens
- **Security:** password hashing, phone number encryption, JWT with session tracking in Redis, login rate-limiting (5 failed attempts → 5 min block)
- **2-Step Verification:** optional OTP sent by email at login
- **Sessions:** logout from one device or from all devices
- **Anonymous messages:** send text + up to 5 images
- **Identity requests:** recipient asks → sender accepts/rejects → private conversation
- **Password reset** via email OTP
- **Validation:** request validation with Zod

## Tech Stack

Node.js · Express 5 · MongoDB (Mongoose) · Redis · JWT · Zod · Multer · Nodemailer · Google Auth Library · Deployed on Vercel

---

## Getting Started

```bash
git clone <your-repo-url>
cd sarahaApp
npm install
```

Create `config/.env`:

```env
PORT=3000
DB_URL=mongodb+srv://<user>:<pass>@<cluster>/<db>
REDIS_URL=redis://127.0.0.1:6379
ACCESS_TOKEN_SECRET=your_access_secret
REFRESH_TOKEN_SECRET=your_refresh_secret
CLIENT_ID=your_google_client_id
EMAIL_USER=your_email@gmail.com
PASS=your_email_app_password
```

Run:

```bash
npm run start:dev
```

Server runs on `http://localhost:3000`.

---

## API Reference

**Base URL:** `https://YOUR-APP.vercel.app`

Protected routes need this header:

```
Authorization: Bearer <accessToken>
```

All successful responses look like:

```json
{ "msg": "done", "data": {}, "status": 200, "timeStamp": "2026-01-01T00:00:00.000Z" }
```

Errors look like:

```json
{ "errMsg": "invalid credentials", "status": 400 }
```

### Users — `/users`

| Method | Endpoint | Auth | Body | Description |
|---|---|:---:|---|---|
| POST | `/users/signup` | No | `fullname, email, phone, password, confirmPassword, gender (0=male, 1=female), userName, age?, bio?` | Create account + sends OTP email |
| PATCH | `/users/confirm-email` | No | `email, otp` | Confirm email |
| POST | `/users/resend-confirm-otp` | No | `email` | Resend confirmation OTP |
| POST | `/users/login` | No | `identifier` (email or username), `password` | Returns `accessToken` + `refreshToken` (or asks for OTP if 2FA is on) |
| POST | `/users/confirm-login-otp` | No | `identifier, otp` | Complete login when 2FA is enabled |
| POST | `/users/signup/gmail` | No | `idToken` | Google sign-in |
| POST | `/users/refresh-token` | No | Header: `Authorization: Bearer <refreshToken>` | Get a new access token |
| GET | `/users/me` | Yes | — | Current user profile |
| POST | `/users/enable-2fa` | Yes | — | Send OTP to enable 2-step verification |
| POST | `/users/confirm-enable-2fa` | Yes | `otp` | Confirm and enable 2FA |
| PATCH | `/users/forget-password` | No | `email` | Send reset OTP |
| PATCH | `/users/reset-password` | No | `email, otp, password, confirmPassword` | Reset password |
| POST | `/users/logout-from-one-device` | Yes | — | Logout current session |
| POST | `/users/logout-from-all-devices` | Yes | — | Logout everywhere |

### Messages — `/messages`

| Method | Endpoint | Auth | Body | Description |
|---|---|:---:|---|---|
| POST | `/messages/send` | Yes | `multipart/form-data`: `content, to (userId), images (up to 5)` | Send an anonymous message |
| GET | `/messages/inbox` | Yes | — | Your received messages (sender hidden unless identity was accepted) |
| POST | `/messages/:messageId/request-identity` | Yes | — | Ask the sender to reveal who they are |
| GET | `/messages/identity-requests` | Yes | — | Requests sent *to you* (as a sender) |
| PATCH | `/messages/identity-requests/:requestId` | Yes | `status`: `accepted` or `rejected` | Respond to a request |
| POST | `/messages/identity-requests/:requestId/conversation` | Yes | — | Open a conversation (after acceptance) |
| POST | `/messages/conversations/:conversationId/messages` | Yes | `multipart/form-data`: `content, images (up to 5)` | Send a message in the conversation |
| GET | `/messages/conversations/:conversationId/messages` | Yes | — | Get conversation messages |

### Identity Request Flow

```
Sender --(anonymous message)--> Recipient
Recipient --(request-identity)--> Sender
Sender --(accepted / rejected)--> Recipient
Recipient --(create conversation)--> private chat opens ```

---

## Try It With Postman

1. Download [`Saraha-App.postman_collection.json`](./Saraha-App.postman_collection.json)
2. In Postman: **Import** and select the file
3. Open the collection, go to **Variables**, and set `baseUrl` to the live API URL (or `http://localhost:3000`)
4. Run in this order: **Signup**, **Confirm Email** (use the OTP from your inbox), **Login**

The Login request saves `accessToken` and `refreshToken` automatically, and every protected request uses them. IDs such as `messageId`, `requestId` and `conversationId` are also saved by the requests that return them, so you can run the identity flow without copying anything by hand.

To send a message, set `recipientId` to the receiver's user id (**Get My Profile** returns yours).

---

## Try It Quickly

```bash
# 1. Signup
curl -X POST https://YOUR-APP.vercel.app/users/signup \
  -H "Content-Type: application/json" \
  -d '{"fullname":"Ahmed Ali","email":"ahmed@example.com","phone":"01012345678","password":"Pass@123","confirmPassword":"Pass@123","gender":0,"userName":"ahmed"}'

# 2. Confirm email with the OTP you received
curl -X PATCH https://YOUR-APP.vercel.app/users/confirm-email \
  -H "Content-Type: application/json" \
  -d '{"email":"ahmed@example.com","otp":"123456"}'

# 3. Login
curl -X POST https://YOUR-APP.vercel.app/users/login \
  -H "Content-Type: application/json" \
  -d '{"identifier":"ahmed","password":"Pass@123"}'
```

---

## Project Structure

```
├── index.js              # App entry (Express app, exported for Vercel)
├── vercel.json           # Vercel config
├── config/.env           # Environment variables (not committed)
└── src
    ├── DB                # Mongo & Redis connections + models
    ├── middlewares       # auth, validation
    ├── modules
    │   ├── User          # controller / service / validation
    │   └── message       # controller / service / validation
    └── utils             # multer, email, hashing, encryption, responses
```

## ‍Author

**Your Name** — [GitHub](https://github.com/your-username) · [LinkedIn](https://linkedin.com/in/your-profile)

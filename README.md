<<<<<<< HEAD
# ConnectX – Real-Time Chat Application

A beginner-friendly MERN + Socket.IO chat app with:
- Register, login and logout (JWT + hashed passwords)
- Direct messages between registered users
- Three public chat rooms: General, Tech and Random
- Instant message delivery with Socket.IO
- MongoDB message history
- Online/offline presence
- Responsive interface

## Requirements
- Node.js 18.18+ (Node.js 20 LTS recommended)
- npm
- MongoDB running locally, or a MongoDB Atlas connection string

## 1. Configure the backend
Open `server/.env.example`, copy it to `server/.env`, and set:
- `MONGODB_URI` to your MongoDB connection string
- `JWT_SECRET` to a long random secret
- `CLIENT_URL` to `http://localhost:5173`

Example local MongoDB URI:
`mongodb://127.0.0.1:27017/connectx`

## 2. Install dependencies
From the ConnectX root folder:

```bash
npm install
npm run install:all
```

## 3. Start the app
Make sure MongoDB is running, then from the root folder:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- Health check: http://localhost:5000/api/health

Alternatively, start the backend and frontend in separate terminals:

```bash
cd server
npm install
npm run dev
```

```bash
cd client
npm install
npm run dev
```

## 4. Test real-time chat
1. Open `http://localhost:5173`.
2. Register a first account.
3. Open a private/incognito window or another browser.
4. Register a second account.
5. Select the other user from the People list and exchange messages.
6. Select General, Tech or Random to test room messaging.
7. Refresh the page; saved messages should still appear.

## Notes
- This is a learning/demo project. Before public production use, add rate limiting, stronger validation, secure cookie-based auth, moderation/reporting, HTTPS, logging and deployment-specific security controls.
- Do not commit `.env` files or share your JWT secret.
- Room names are currently a small predefined list to keep the first version simple.
=======
# ConnectX
Real-time chat application built with React, Node.js, Express, MongoDB, and Socket.IO.
>>>>>>> c13bbbeea08acd1fc0ca2e8782ba8a4dc181e2c9

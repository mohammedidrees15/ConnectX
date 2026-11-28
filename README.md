# ConnectX – Real-Time Chat Application

A full-stack real-time messaging application built with **React, Node.js, Express, MongoDB, and Socket.IO**. ConnectX enables users to communicate through private conversations and public chat rooms, with instant message delivery and online/offline presence.

## Features

- **User Authentication** – Secure registration and login using JWT authentication and hashed passwords.
- **Private Messaging** – Send and receive direct messages between registered users.
- **Public Chat Rooms** – Participate in General, Tech, and Random chat rooms.
- **Real-Time Communication** – Instant message delivery powered by Socket.IO.
- **Message Persistence** – Store and retrieve chat history using MongoDB.
- **Online Presence** – View users' online and offline status.
- **Responsive UI** – Chat interface designed for different screen sizes.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, JavaScript, HTML, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Real-Time Communication | Socket.IO |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| Development Tools | Git, GitHub, npm, VS Code |

## Project Structure

```text
ConnectX/
├── client/              # React frontend
├── server/              # Express backend
├── package.json         # Root scripts and dependencies
└── README.md
```

## Getting Started

Follow these steps to run ConnectX locally.

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (18.18+ recommended; Node.js 20 LTS preferred)
- npm
- [MongoDB](https://www.mongodb.com/) local installation or MongoDB Atlas account

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd ConnectX
```

### 2. Configure Environment Variables

Create a `.env` file inside the `server/` directory using the provided example:

```bash
cp server/.env.example server/.env
```

Configure the following variables:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
```

Use your own MongoDB connection string and a strong, randomly generated JWT secret.

### 3. Install Dependencies

From the project root directory, run:

```bash
npm install
npm run install:all
```

### 4. Run the Application

Start the frontend and backend using:

```bash
npm run dev
```

The application will be available at:

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| API Health Check | http://localhost:5000/api/health |

Alternatively, start the services separately:

**Backend**
```bash
cd server
npm install
npm run dev
```

**Frontend**
```bash
cd client
npm install
npm run dev
```

## Testing the Application

To test the real-time messaging functionality:

1. Open the application in your browser.
2. Register a new user account and log in.
3. Open another browser or an incognito window.
4. Register a second account.
5. Select the other user from the People list.
6. Exchange private messages and verify instant delivery.
7. Join the General, Tech, or Random room and test group messaging.
8. Refresh the application and verify that previous messages are still available.

## Real-Time Communication

ConnectX uses **Socket.IO** to establish real-time, bidirectional communication between connected clients and the backend.

When a user sends a message, the server processes the message and delivers it to the intended recipient or chat room. Messages are also stored in MongoDB so that chat history remains available after refreshing the application.

## Security Considerations

- Passwords are hashed before being stored.
- JWT authentication is used to protect authenticated functionality.
- Environment variables are used for sensitive configuration.
- `.env` files should never be committed to version control.

For production deployments, additional security measures such as rate limiting, input validation, secure cookie-based authentication, HTTPS, and monitoring should be considered.

## Future Improvements

- Typing indicators
- Message read receipts
- Image and file sharing
- Message search
- Dark mode
- Improved user profile management

## Author

**Mohammed Idrees K S**

- GitHub: [@mohammedidrees15](https://github.com/mohammedidrees15)
- LinkedIn: [mohammedidrees01](https://linkedin.com/in/mohammedidrees01)

---

*ConnectX is a full-stack learning project demonstrating authentication, database integration, REST APIs, and real-time communication using Socket.IO.*

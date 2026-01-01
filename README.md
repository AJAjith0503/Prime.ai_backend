# Authentication & Task Management System

![Status](https://img.shields.io/badge/Status-Completed-success)
![Stack](https://img.shields.io/badge/Stack-MERN-blue)

A scalable, full-stack web application built as part of the backend internship assignment. It features secure JWT authentication, role-based access control, and a modern frontend UI.

## 🚀 Features

### Backend
*   **Authentication**: Secure User Registration & Login with `bcrypt` (hashing) and `jsonwebtoken` (JWT).
*   **Authorization**: Role-Based Access Control (RBAC) protecting specific routes (Admin vs User).
*   **CRUD Operations**: Complete management of `Tasks`.
*   **Security**: Helmet for headers, CORS enabled, input validation.
*   **Documentation**: Auto-generated Swagger UI.

### Frontend
*   **Modern UI**: Built with React and Tailwind CSS.
*   **Interactive**: Glassmorphism design, toast notifications, and responsive layout.
*   **State Management**: Context API for smooth authentication handling.

## 🛠️ Tech Stack
*   **Frontend**: React (Vite), Tailwind CSS, Axios, React Router, React Toastify.
*   **Backend**: Node.js, Express.js.
*   **Database**: MongoDB (Mongoose).
*   **Dev Tools**: Nodemon, Concurrently (optional).

## 📂 Project Structure
```
root/
├── client/          # React Frontend
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
├── server/          # Express Backend
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── routes/
├── SCALABILITY.md   # Architectural decisions & scaling roadmap
└── PROJECT_PLAN.md  # Initial implementation plan
```

## 🏁 Getting Started

### Prerequisites
*   Node.js installed.
*   MongoDB running locally (default: `mongodb://localhost:27017`).

### 1. Setup Backend
```bash
cd server
npm install
npm run dev
```
The server will start on `http://localhost:5000`.
**API Documentation**: `http://localhost:5000/api-docs`

### 2. Setup Frontend
```bash
cd client
npm install
npm run dev
```
The client will start on `http://localhost:5173`.

## 🧪 Testing the App
1.  Open the frontend at `http://localhost:5173`.
2.  **Register** a new account (Role defaults to 'user').
3.  **Login** to access the Dashboard.
4.  **Create** new tasks and manage them.
5.  Check Swagger docs to test APIs directly.

## 📜 License
This project is for educational purposes.

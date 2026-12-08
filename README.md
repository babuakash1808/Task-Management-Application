# TaskFlow — Full-Stack Task Management Application

A secure, modular full-stack task management system built with **Node.js, Express, MongoDB, Mongoose, and Vanilla JavaScript**.

## Features
- **Authentication & Authorization:** Registration and login with `bcryptjs` password hashing and `JWT` stored inside `HTTP-only` cookies.
- **Strict Ownership Enforcement:** Backend middleware and controller checks guarantee users can only read, update, or delete their own tasks.
- **Full Task CRUD:** Create, view, update, and delete tasks with due dates, priority levels (`Low`, `Medium`, `High`), and statuses (`Pending`, `In Progress`, `Completed`).
- **Live Analytics Dashboard:** Real-time calculation of total, pending, in-progress, completed, and overdue tasks.
- **Search, Filtering & Sorting:** Instant client-side search by title, status/priority filters, and chronological sorting.
- **Security Hardening:** Configured with `helmet`, `cors`, `express-rate-limit`, input sanitization, and XSS-safe DOM rendering.

## Setup & Local Execution

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB](https://www.mongodb.com/) (Local Community Server or MongoDB Atlas URI)

### 2. Install Dependencies
```bash
cd backend
npm install
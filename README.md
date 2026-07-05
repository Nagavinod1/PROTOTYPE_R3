# Real-Time Hospital Bed and Blood Information System

This project is a full-stack demo for tracking hospital bed availability and blood stock in near real time.

## Features

- Live hospital bed availability dashboard
- Blood stock monitoring by blood group
- User request and registration capture
- MongoDB-backed APIs with demo fallback data
- Responsive frontend built with HTML, CSS, and JavaScript

## Tech Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example`.

3. Start MongoDB locally or use a remote connection string.

4. Run the app:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000`.

## API Endpoints

- `GET /api/dashboard`
- `GET /api/hospitals`
- `POST /api/hospitals`
- `GET /api/blood-stocks`
- `POST /api/blood-stocks`
- `GET /api/users`
- `POST /api/users`

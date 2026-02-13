# Student Attendance & Fee Management System

Full-stack web application for managing student attendance and fee records, with an admin dashboard, JWT authentication, and responsive UI.

## Tech Stack

- **Frontend:** React 18, Tailwind CSS, React Router v6, Axios, Context API
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose ODM)
- **Auth:** JWT (JSON Web Tokens)

## Features

- **Authentication:** Admin login, JWT, protected routes, session handling
- **Students:** CRUD, search, pagination, duplicate roll number validation
- **Attendance:** Monthly grid (present/absent per day), working days, summary stats
- **Fees:** Monthly fee status (Paid/Unpaid/Pending/Partial), summary, bulk update
- **Reports:** Attendance & fee summaries, export to CSV, print-friendly view
- **UI:** Responsive (mobile/tablet/desktop), toasts, modals, loading states, error boundaries

## Project Structure

```
project/
├── frontend/          # React app
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
├── backend/
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── config/
│   ├── seeds/
│   └── server.js
└── README.md
```

## Setup

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### Backend

1. Go to the backend folder and install dependencies:

   ```bash
   cd backend
   npm install
   ```

2. Create a `.env` file (copy from `.env.example`):

   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/student_attendance_db
   JWT_SECRET=your_super_secret_jwt_key_change_in_production
   NODE_ENV=development
   ```

3. Start MongoDB (if local), then run the server:

   ```bash
   npm run dev
   ```

   Server runs at `http://localhost:5000`.

4. (Optional) Seed default admin and sample students:

   ```bash
   npm run seed
   ```

   Default login: **admin@school.com** / **admin123**

### Frontend

1. Go to the frontend folder and install dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. Create a `.env` file:

   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

3. Start the app:

   ```bash
   npm start
   ```

   App runs at `http://localhost:3000`.

## API Endpoints

### Auth

- `POST /api/auth/login` — Admin login (email, password)
- `GET /api/auth/verify` — Verify JWT (Bearer token required)
- `POST /api/auth/logout` — Logout

### Students

- `GET /api/students?search=&page=&limit=` — List students
- `POST /api/students` — Add student
- `PUT /api/students/:id` — Update student
- `DELETE /api/students/:id` — Delete student (cascades attendance & fees)

### Attendance

- `GET /api/attendance/:month` — Get attendance for month (YYYY-MM)
- `POST /api/attendance` — Save monthly attendance
- `GET /api/attendance/summary/:studentId/:month` — Student summary
- `GET /api/attendance/overall/:month` — Overall stats

### Fees

- `GET /api/fees/:month` — Get fee records for month
- `POST /api/fees` — Add/update fee records
- `PUT /api/fees/:id` — Update single fee
- `GET /api/fees/summary/:month` — Fee collection summary

## Postman

Import `postman/Student_Attendance_API.json` into Postman for all API routes. Set environment variable `baseUrl` = `http://localhost:5000` and `token` after login.

## Deployment

- **Backend:** Set `NODE_ENV=production`, `MONGODB_URI`, and a strong `JWT_SECRET`. Optionally set `CORS_ORIGIN` to your frontend URL.
- **Frontend:** Set `REACT_APP_API_URL` to your backend API URL, then run `npm run build` and serve the `build` folder.

## License

MIT

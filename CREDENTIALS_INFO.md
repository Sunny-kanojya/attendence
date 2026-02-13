# Credentials Storage & Authentication Guide

## Where Credentials Are Stored

### 1. **Database (MongoDB) - Permanent Storage**

**Location:** MongoDB database named `student_attendance_db` (or as configured in `backend/.env`)

**Collection:** `admins`

**What's Stored:**
- **Email:** Stored as plain text (e.g., `admin@school.com`)
- **Password:** Stored as **hashed** using bcrypt (never stored in plain text)
- **Name:** Admin's display name
- **Timestamps:** Created/updated dates

**Example Document:**
```json
{
  "_id": "698ec6617e5196e09ea6de13",
  "email": "admin@school.com",
  "password": "$2a$12$hashed_password_here...",  // Hashed with bcrypt
  "name": "School Admin",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

**How to View:**
- Use MongoDB Compass or MongoDB shell:
  ```bash
  mongosh
  use student_attendance_db
  db.admins.find().pretty()
  ```

### 2. **Browser LocalStorage - Temporary Session Storage**

**Location:** Browser's localStorage (client-side only)

**What's Stored:**
- **Token:** JWT token (expires in 7 days)
  - Key: `token`
  - Value: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
  
- **Admin Info:** Admin details (id, email, name)
  - Key: `admin`
  - Value: `{"id":"...","email":"admin@school.com","name":"School Admin"}`

**How to View:**
1. Open browser DevTools (F12)
2. Go to Application tab → Local Storage → `http://localhost:3000`
3. You'll see `token` and `admin` keys

**Security Note:** 
- Tokens are automatically removed on logout
- Tokens expire after 7 days
- If token is invalid, user is redirected to login

### 3. **Default Credentials (After Seeding)**

**Email:** `admin@school.com`  
**Password:** `admin123`

**To Create These Credentials:**
```bash
cd backend
npm run seed
```

## How Authentication Works

### Login Flow:

1. **User enters email/password** → Frontend (`Login.js`)
2. **Frontend sends POST request** → `/api/auth/login`
3. **Backend checks database** → Finds admin by email
4. **Backend verifies password** → Compares with bcrypt hash
5. **Backend generates JWT token** → Valid for 7 days
6. **Backend returns token + admin info** → Frontend receives response
7. **Frontend stores in localStorage** → `token` and `admin` keys
8. **Frontend redirects to dashboard** → User is logged in

### Protected Routes:

- Every API request includes: `Authorization: Bearer <token>`
- Backend middleware (`auth.js`) verifies token
- If token is invalid/expired → Returns 401 → Frontend redirects to login

## Troubleshooting Login Issues

### If "Nothing Happens" When Clicking Login:

1. **Check Browser Console (F12):**
   - Look for errors (red messages)
   - Check Network tab → See if request is sent
   - Check if response is received

2. **Verify Backend is Running:**
   ```bash
   # Check if port 5000 is listening
   netstat -ano | findstr :5000
   ```

3. **Verify Database is Seeded:**
   ```bash
   cd backend
   npm run seed
   ```

4. **Check API URL:**
   - Verify `frontend/.env` has: `REACT_APP_API_URL=http://localhost:5000/api`
   - Restart frontend after changing .env

5. **Check CORS:**
   - Backend should allow `http://localhost:3000`
   - Check `backend/server.js` CORS configuration

### Common Issues:

- **"Invalid email or password"** → Database not seeded → Run `npm run seed`
- **Network error** → Backend not running → Start backend server
- **CORS error** → Backend CORS config issue → Check `server.js`
- **Token not saving** → Browser localStorage disabled → Enable in browser settings

## Security Features

1. **Password Hashing:** Passwords are hashed with bcrypt (12 rounds)
2. **JWT Tokens:** Secure, signed tokens with expiration
3. **No Plain Text Passwords:** Never stored or transmitted in plain text
4. **Automatic Logout:** On token expiration or invalid token
5. **Protected Routes:** All API endpoints require valid token (except `/api/auth/login`)

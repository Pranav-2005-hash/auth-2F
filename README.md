# 🔐 Auth 2FA - Full-Stack Authentication System

A complete authentication system with Two-Factor Authentication (2FA) using MongoDB, Node.js, Express, React, and Passport.js.

## ✨ Features

- ✅ **User Registration & Login** - Email/password authentication
- ✅ **Two-Factor Authentication (2FA)** - TOTP-based using Speakeasy
- ✅ **QR Code Setup** - Easy enrollment with Google Authenticator, Authy, etc.
- ✅ **Secure Sessions** - MongoDB session store with express-session
- ✅ **Password Hashing** - BCrypt for secure password storage
- ✅ **Protected Routes** - Private route protection in React
- ✅ **Clean UI** - Modern, responsive React interface
- ✅ **RESTful API** - Well-structured backend API

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Passport.js** - Authentication middleware
- **Speakeasy** - TOTP generation and verification
- **QRCode** - QR code generation for 2FA setup
- **BCrypt** - Password hashing
- **Express-Session** - Session management
- **Connect-Mongo** - MongoDB session store

### Frontend
- **React** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **CSS3** - Styling with modern animations

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **MongoDB** (running locally or remote instance)

## 🚀 Installation & Setup

### 1. Clone or Download the Project

```bash
cd auth-2fa-app
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Configure environment variables
# Edit the .env file with your settings
# MONGODB_URI=mongodb://localhost:27017/auth-2fa-db
# SESSION_SECRET=your-super-secret-session-key-change-this-in-production
# PORT=5000
# CLIENT_URL=http://localhost:3000

# Start MongoDB (if running locally)
# On macOS/Linux:
mongod

# On Windows:
# mongod.exe

# Start the backend server
npm start

# Or for development with auto-reload:
npm run dev
```

The backend server will start on `http://localhost:5000`

### 3. Frontend Setup

Open a new terminal window:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the React development server
npm start
```

The frontend will start on `http://localhost:3000` and automatically open in your browser.

## 📱 Usage Guide

### 1. Register a New Account
1. Navigate to `http://localhost:3000`
2. Click "Sign up" link
3. Enter your email and password (minimum 6 characters)
4. Click "Create Account"

### 2. Login
1. Enter your registered email and password
2. Click "Sign In"
3. If 2FA is enabled, you'll be prompted for your 2FA code

### 3. Enable Two-Factor Authentication

Once logged in to the dashboard:

1. Click "Enable 2FA" button
2. Scan the QR code with your authenticator app:
   - Google Authenticator (iOS/Android)
   - Authy (iOS/Android/Desktop)
   - Microsoft Authenticator
   - Any TOTP-compatible app

3. Enter the 6-digit code from your authenticator app
4. Click "Enable 2FA" to complete setup

Your account is now protected with 2FA!

### 4. Login with 2FA

1. Enter email and password as usual
2. You'll be redirected to the 2FA verification page
3. Open your authenticator app
4. Enter the current 6-digit code
5. Click "Verify" to complete login

### 5. Disable 2FA

From the dashboard:

1. Open your authenticator app and get the current code
2. Enter the 6-digit code
3. Click "Disable 2FA"

## 🔌 API Endpoints

### Authentication Routes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| POST | `/api/auth/verify-2fa` | Verify 2FA code | Yes |
| POST | `/api/auth/setup-2fa` | Generate 2FA secret & QR | Yes |
| POST | `/api/auth/enable-2fa` | Enable 2FA | Yes |
| POST | `/api/auth/disable-2fa` | Disable 2FA | Yes |
| GET | `/api/auth/me` | Get current user | Yes |
| POST | `/api/auth/logout` | Logout user | No |

### Example API Calls

**Register:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}' \
  -c cookies.txt
```

**Get Current User:**
```bash
curl http://localhost:5000/api/auth/me \
  -b cookies.txt
```

## 🗂️ Project Structure

```
auth-2fa-app/
├── backend/
│   ├── config/
│   │   └── passport.js          # Passport configuration
│   ├── models/
│   │   └── User.js              # User model with 2FA fields
│   ├── routes/
│   │   └── auth.js              # Authentication routes
│   ├── .env                     # Environment variables
│   ├── package.json             # Backend dependencies
│   └── server.js                # Express server setup
│
├── frontend/
│   ├── public/
│   │   └── index.html           # HTML template
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.js         # Login page
│   │   │   ├── Register.js      # Registration page
│   │   │   ├── Verify2FA.js     # 2FA verification page
│   │   │   ├── Dashboard.js     # User dashboard
│   │   │   ├── Auth.css         # Auth pages styling
│   │   │   └── Dashboard.css    # Dashboard styling
│   │   ├── api.js               # API configuration
│   │   ├── AuthContext.js       # Auth state management
│   │   ├── App.js               # Main app component
│   │   ├── App.css              # App styling
│   │   ├── index.js             # Entry point
│   │   └── index.css            # Global styles
│   ├── .env                     # Frontend environment variables
│   └── package.json             # Frontend dependencies
│
└── README.md                    # This file
```

## 🔒 Security Features

1. **Password Hashing** - BCrypt with salt rounds
2. **Session Management** - Secure sessions stored in MongoDB
3. **TOTP 2FA** - Time-based One-Time Passwords
4. **HTTP-Only Cookies** - Prevents XSS attacks
5. **CORS Protection** - Configured for specific origins
6. **Input Validation** - Server-side validation for all inputs

## 🎨 UI Features

- Modern gradient backgrounds
- Smooth animations and transitions
- Responsive design (mobile-friendly)
- Loading states and error handling
- Clean, intuitive user interface
- Accessibility considerations

## 🧪 Testing

### Test User Flow:

1. Register a new account
2. Login with credentials
3. Enable 2FA from dashboard
4. Logout
5. Login again (should require 2FA code)
6. Disable 2FA if needed

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod` or `sudo systemctl start mongod`
- Check connection string in `.env` file
- Verify MongoDB is accessible on port 27017

### Port Already in Use
```bash
# Backend (port 5000)
lsof -i :5000
kill -9 <PID>

# Frontend (port 3000)
lsof -i :3000
kill -9 <PID>
```

### Session Issues
- Clear browser cookies
- Restart both servers
- Check MongoDB session store connection

### 2FA Code Not Working
- Ensure device time is synced correctly
- Check if secret was properly saved
- Try codes within 30-second window

## 📝 Environment Variables

### Backend (.env)
```env
MONGODB_URI=mongodb://localhost:27017/auth-2fa-db
SESSION_SECRET=your-super-secret-session-key-change-this-in-production
PORT=5000
CLIENT_URL=http://localhost:3000
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 🚀 Production Deployment

### Backend
1. Set `NODE_ENV=production`
2. Use strong `SESSION_SECRET`
3. Enable HTTPS
4. Use secure cookies
5. Set proper CORS origins
6. Use production MongoDB instance

### Frontend
1. Build the app: `npm run build`
2. Serve static files
3. Configure proper API URL

## 📚 Resources

- [Passport.js Documentation](http://www.passportjs.org/)
- [Speakeasy Documentation](https://github.com/speakeasyjs/speakeasy)
- [Express Session](https://github.com/expressjs/session)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [React Documentation](https://react.dev/)

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

This project is open source and available for educational purposes.

## 👨‍💻 Author

Built with ❤️ using modern web technologies

---

**Happy Coding! 🎉**

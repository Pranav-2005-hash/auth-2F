# 📁 Project Structure

```
auth-2fa-app/
│
├── 📄 README.md                    # Comprehensive documentation
├── 📄 QUICKSTART.md                # Quick start guide
├── 📄 API_DOCUMENTATION.md         # Complete API reference
├── 📄 .gitignore                   # Git ignore rules
│
├── 🔧 backend/                     # Node.js + Express Backend
│   ├── 📁 config/
│   │   └── passport.js             # Passport.js configuration (Local Strategy)
│   │
│   ├── 📁 models/
│   │   └── User.js                 # User model with 2FA fields
│   │                               # - email, password (hashed)
│   │                               # - twoFactorSecret, twoFactorEnabled
│   │
│   ├── 📁 routes/
│   │   └── auth.js                 # Authentication routes
│   │                               # - POST /register
│   │                               # - POST /login
│   │                               # - POST /verify-2fa
│   │                               # - POST /setup-2fa
│   │                               # - POST /enable-2fa
│   │                               # - POST /disable-2fa
│   │                               # - GET /me
│   │                               # - POST /logout
│   │
│   ├── 📄 server.js                # Express server setup
│   │                               # - MongoDB connection
│   │                               # - Session management (MongoDB store)
│   │                               # - CORS configuration
│   │                               # - Passport initialization
│   │
│   ├── 📄 package.json             # Backend dependencies
│   └── 📄 .env                     # Environment variables
│                                   # - MONGODB_URI
│                                   # - SESSION_SECRET
│                                   # - PORT
│                                   # - CLIENT_URL
│
└── ⚛️ frontend/                    # React Frontend
    ├── 📁 public/
    │   └── index.html              # HTML template
    │
    ├── 📁 src/
    │   ├── 📁 pages/
    │   │   ├── Login.js            # Login page component
    │   │   ├── Register.js         # Registration page
    │   │   ├── Verify2FA.js        # 2FA verification page
    │   │   ├── Dashboard.js        # User dashboard (2FA management)
    │   │   ├── Auth.css            # Auth pages styling
    │   │   └── Dashboard.css       # Dashboard styling
    │   │
    │   ├── api.js                  # Axios API configuration
    │   ├── AuthContext.js          # Global auth state management
    │   ├── App.js                  # Main app with routing
    │   ├── App.css                 # App-level styles
    │   ├── index.js                # React entry point
    │   └── index.css               # Global CSS reset
    │
    ├── 📄 package.json             # Frontend dependencies
    └── 📄 .env                     # Environment variables
                                    # - REACT_APP_API_URL
```

## 🔑 Key Components Explained

### Backend Architecture

**server.js**
- Entry point for the backend
- Configures Express middleware
- Sets up MongoDB connection with Mongoose
- Configures session management with MongoDB store
- Initializes Passport.js for authentication
- Sets up CORS for frontend communication

**models/User.js**
- Mongoose schema for user data
- Password hashing with bcrypt (pre-save hook)
- 2FA fields: secret storage and enable/disable status
- Password comparison method

**config/passport.js**
- Local strategy configuration
- Email/password authentication
- User serialization/deserialization for sessions

**routes/auth.js**
- All authentication endpoints
- Registration, login, logout logic
- 2FA setup, enable, disable, verification
- Protected route middleware

### Frontend Architecture

**App.js**
- React Router configuration
- Public and private route protection
- Loading states

**AuthContext.js**
- Global authentication state
- User data management
- Auth methods (login, logout, register, verify2FA)
- Automatic auth check on mount

**pages/**
- **Login.js** - Email/password login form
- **Register.js** - New user registration
- **Verify2FA.js** - 6-digit code verification
- **Dashboard.js** - User profile and 2FA management

**api.js**
- Axios instance with credentials
- All API endpoint functions
- Centralized API communication

### Design Features

**Modern UI/UX**
- Gradient backgrounds with animated patterns
- Smooth transitions and animations
- Responsive design (mobile-first)
- Loading states and error handling
- Clean, accessible forms

**Security**
- HTTP-only cookies
- CSRF protection via same-site cookies
- Secure password hashing
- TOTP-based 2FA
- Session management in MongoDB

## 📊 Data Flow

### Registration Flow
```
User → Frontend (Register.js) → API (POST /register) 
→ Backend (routes/auth.js) → User Model → MongoDB
→ Password Hashed → User Created → Response
```

### Login Flow (Without 2FA)
```
User → Frontend (Login.js) → API (POST /login)
→ Passport.js → User Model → Password Check
→ Session Created → Cookie Set → Dashboard
```

### Login Flow (With 2FA)
```
User → Frontend (Login.js) → API (POST /login)
→ Passport.js → User Model → Password Check
→ Partial Session → Frontend (Verify2FA.js)
→ API (POST /verify-2fa) → Speakeasy Verify
→ Full Session → Dashboard
```

### 2FA Setup Flow
```
Dashboard → API (POST /setup-2fa) → Speakeasy Generate
→ QR Code Created → Display to User → Scan with App
→ Enter Code → API (POST /enable-2fa) → Verify
→ Save Secret → 2FA Enabled
```

## 🔒 Security Measures

1. **Password Security**
   - BCrypt hashing with salt
   - Minimum 6 characters (configurable)
   - Never stored in plain text

2. **Session Security**
   - Stored in MongoDB (not in memory)
   - HTTP-only cookies
   - Secure flag in production
   - 7-day expiration

3. **2FA Security**
   - TOTP standard (RFC 6238)
   - 30-second time window
   - 6-digit codes
   - Backup secret for recovery

4. **API Security**
   - CORS configured for specific origin
   - Session-based authentication
   - Protected routes with middleware
   - Input validation

## 📦 Dependencies

### Backend
- **express** - Web framework
- **mongoose** - MongoDB ODM
- **passport** - Authentication
- **passport-local** - Local strategy
- **bcrypt** - Password hashing
- **speakeasy** - TOTP generation
- **qrcode** - QR code generation
- **express-session** - Session middleware
- **connect-mongo** - MongoDB session store
- **cors** - CORS middleware
- **dotenv** - Environment variables

### Frontend
- **react** - UI library
- **react-dom** - DOM rendering
- **react-router-dom** - Routing
- **axios** - HTTP client
- **react-scripts** - Build tools

## 🎯 Features Checklist

- ✅ User registration with email/password
- ✅ User login with session management
- ✅ Two-factor authentication (TOTP)
- ✅ QR code generation for 2FA setup
- ✅ Authenticator app integration
- ✅ 2FA enable/disable functionality
- ✅ Secure password hashing (BCrypt)
- ✅ MongoDB session storage
- ✅ Protected API routes
- ✅ Protected frontend routes
- ✅ Modern, responsive UI
- ✅ Error handling and validation
- ✅ Loading states
- ✅ Logout functionality
- ✅ Session persistence
- ✅ CORS configuration
- ✅ Environment-based configuration

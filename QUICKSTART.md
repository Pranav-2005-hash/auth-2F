# 🚀 Quick Start Guide

Get up and running with Auth 2FA in minutes!

## Prerequisites
- Node.js installed
- MongoDB running locally (or connection string ready)

## Steps

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Start Backend Server
```bash
# Make sure MongoDB is running first!
npm start
```
✅ Backend running on http://localhost:5000

### 3. Install Frontend Dependencies
```bash
# Open new terminal
cd frontend
npm install
```

### 4. Start Frontend
```bash
npm start
```
✅ Frontend running on http://localhost:3000

## First Time Setup

1. **Register Account**
   - Go to http://localhost:3000
   - Click "Sign up"
   - Enter email & password

2. **Login**
   - Enter your credentials
   - Click "Sign In"

3. **Enable 2FA** (Optional but recommended)
   - From dashboard, click "Enable 2FA"
   - Scan QR code with Google Authenticator or Authy
   - Enter the 6-digit code
   - Done! Your account is now secured with 2FA

## Test the Flow

1. Logout
2. Login again
3. If 2FA is enabled, you'll need to enter the code from your authenticator app
4. Success! 🎉

## Common Issues

**MongoDB not connecting?**
```bash
# Start MongoDB
mongod

# Or on Linux/Mac
sudo systemctl start mongod
```

**Port already in use?**
```bash
# Kill process on port 5000
lsof -i :5000 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Kill process on port 3000
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9
```

**Need to reset everything?**
```bash
# Drop the database in MongoDB shell
mongosh
use auth-2fa-db
db.dropDatabase()
```

That's it! You're all set up! 🎊

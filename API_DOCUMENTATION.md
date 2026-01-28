# 📡 API Documentation

Complete API reference for the Auth 2FA backend.

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require authentication via session cookies. Sessions are established after successful login.

---

## Endpoints

### 1. Register User

Create a new user account.

**Endpoint:** `POST /auth/register`

**Authentication:** Not required

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Success Response (201):**
```json
{
  "message": "User registered successfully"
}
```

**Error Responses:**
- `400` - Invalid input or user already exists
- `500` - Server error

---

### 2. Login

Authenticate user and create session.

**Endpoint:** `POST /auth/login`

**Authentication:** Not required

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Success Response (200) - Without 2FA:**
```json
{
  "requiresTwoFactor": false,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "twoFactorEnabled": false
  }
}
```

**Success Response (200) - With 2FA:**
```json
{
  "requiresTwoFactor": true,
  "message": "Please enter your 2FA code"
}
```

**Error Responses:**
- `401` - Invalid credentials
- `500` - Server error

---

### 3. Verify 2FA Code

Verify two-factor authentication code during login.

**Endpoint:** `POST /auth/verify-2fa`

**Authentication:** Required (partial session after login)

**Request Body:**
```json
{
  "token": "123456"
}
```

**Success Response (200):**
```json
{
  "message": "2FA verification successful",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "twoFactorEnabled": true
  }
}
```

**Error Responses:**
- `400` - Token required or no 2FA verification in progress
- `401` - Invalid 2FA code
- `500` - Server error

---

### 4. Setup 2FA

Generate 2FA secret and QR code for enrollment.

**Endpoint:** `POST /auth/setup-2fa`

**Authentication:** Required

**Request Body:** None

**Success Response (200):**
```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANS..."
}
```

**Error Responses:**
- `401` - Unauthorized
- `404` - User not found
- `500` - Server error

---

### 5. Enable 2FA

Verify and activate two-factor authentication.

**Endpoint:** `POST /auth/enable-2fa`

**Authentication:** Required

**Request Body:**
```json
{
  "token": "123456"
}
```

**Success Response (200):**
```json
{
  "message": "2FA enabled successfully"
}
```

**Error Responses:**
- `400` - Token required or no 2FA setup in progress
- `401` - Invalid 2FA code
- `500` - Server error

---

### 6. Disable 2FA

Disable two-factor authentication for the account.

**Endpoint:** `POST /auth/disable-2fa`

**Authentication:** Required

**Request Body:**
```json
{
  "token": "123456"
}
```

**Success Response (200):**
```json
{
  "message": "2FA disabled successfully"
}
```

**Error Responses:**
- `400` - Token required or 2FA not enabled
- `401` - Invalid 2FA code
- `500` - Server error

---

### 7. Get Current User

Retrieve currently authenticated user information.

**Endpoint:** `GET /auth/me`

**Authentication:** Required

**Request Body:** None

**Success Response (200):**
```json
{
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "twoFactorEnabled": true
  },
  "isFullyAuthenticated": true
}
```

**Error Responses:**
- `401` - Unauthorized

---

### 8. Logout

Destroy user session and logout.

**Endpoint:** `POST /auth/logout`

**Authentication:** Not required (but session should exist)

**Request Body:** None

**Success Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

**Error Responses:**
- `500` - Logout or session destroy error

---

## Session Management

### Session Storage
Sessions are stored in MongoDB using `connect-mongo` store.

### Cookie Configuration
- **maxAge:** 7 days (604800000 ms)
- **httpOnly:** true
- **secure:** true (in production)
- **sameSite:** 'lax' (development) / 'none' (production)

### Session Data Structure
```javascript
{
  userId: "507f1f77bcf86cd799439011",
  requiresTwoFactor: false,
  isFullyAuthenticated: true,
  passport: {
    user: "507f1f77bcf86cd799439011"
  }
}
```

---

## Error Handling

All endpoints return errors in the following format:

```json
{
  "message": "Error description"
}
```

### HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 404 | Not Found |
| 500 | Internal Server Error |

---

## CORS Configuration

Allowed origin: `http://localhost:3000` (configurable via CLIENT_URL env var)

Credentials: Enabled

---

## Rate Limiting

Currently not implemented. Consider adding for production:
- Login attempts: 5 per 15 minutes
- 2FA verification: 3 per 5 minutes
- Registration: 3 per hour

---

## Example Workflows

### Complete Registration & 2FA Setup Flow

```bash
# 1. Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# 2. Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' \
  -c cookies.txt

# 3. Setup 2FA
curl -X POST http://localhost:5000/api/auth/setup-2fa \
  -b cookies.txt

# 4. Enable 2FA (with code from authenticator app)
curl -X POST http://localhost:5000/api/auth/enable-2fa \
  -H "Content-Type: application/json" \
  -d '{"token":"123456"}' \
  -b cookies.txt

# 5. Logout
curl -X POST http://localhost:5000/api/auth/logout \
  -b cookies.txt

# 6. Login with 2FA
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' \
  -c cookies.txt

# 7. Verify 2FA
curl -X POST http://localhost:5000/api/auth/verify-2fa \
  -H "Content-Type: application/json" \
  -d '{"token":"123456"}' \
  -b cookies.txt
```

---

## Security Considerations

1. **Password Requirements:** Minimum 6 characters (increase for production)
2. **2FA Window:** 2 time steps (±60 seconds tolerance)
3. **Session Security:** HTTP-only cookies prevent XSS
4. **HTTPS:** Required in production for secure cookies
5. **Input Validation:** All inputs are validated server-side
6. **Error Messages:** Generic messages to prevent user enumeration

---

## Database Schema

### User Model
```javascript
{
  _id: ObjectId,
  email: String (unique, lowercase, trimmed),
  password: String (hashed with bcrypt),
  twoFactorSecret: String (nullable),
  twoFactorEnabled: Boolean,
  twoFactorTempSecret: String (nullable),
  createdAt: Date
}
```

### Session Model (Auto-managed by connect-mongo)
```javascript
{
  _id: String,
  expires: Date,
  session: Object
}
```

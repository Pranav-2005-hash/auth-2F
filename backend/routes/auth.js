const express = require('express');
const passport = require('passport');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const User = require('../models/User');

const router = express.Router();

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: 'Unauthorized' });
};

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // Create new user
    const user = new User({ email, password });
    await user.save();
    
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login user
router.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) {
      return res.status(500).json({ message: 'Server error' });
    }
    
    if (!user) {
      return res.status(401).json({ message: info.message || 'Authentication failed' });
    }
    
    req.logIn(user, (err) => {
      if (err) {
        return res.status(500).json({ message: 'Login error' });
      }
      
      // Store partial login status if 2FA is enabled
      if (user.twoFactorEnabled) {
        req.session.userId = user._id;
        req.session.requiresTwoFactor = true;
        req.session.isFullyAuthenticated = false;
        
        return res.json({
          requiresTwoFactor: true,
          message: 'Please enter your 2FA code'
        });
      }
      
      req.session.isFullyAuthenticated = true;
      
      res.json({
        requiresTwoFactor: false,
        user: {
          id: user._id,
          email: user.email,
          twoFactorEnabled: user.twoFactorEnabled
        }
      });
    });
  })(req, res, next);
});

// Verify 2FA code
router.post('/verify-2fa', isAuthenticated, async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ message: 'Token is required' });
    }
    
    // Check if user requires 2FA
    if (!req.session.requiresTwoFactor) {
      return res.status(400).json({ message: 'No 2FA verification required' });
    }
    
    const user = await User.findById(req.session.userId);
    
    if (!user || !user.twoFactorSecret) {
      return res.status(400).json({ message: 'Invalid request' });
    }
    
    // Verify the token
    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token: token,
      window: 2 // Allow 2 time steps before/after for clock skew
    });
    
    if (!verified) {
      return res.status(401).json({ message: 'Invalid 2FA code' });
    }
    
    // Mark session as fully authenticated
    req.session.requiresTwoFactor = false;
    req.session.isFullyAuthenticated = true;
    
    res.json({
      message: '2FA verification successful',
      user: {
        id: user._id,
        email: user.email,
        twoFactorEnabled: user.twoFactorEnabled
      }
    });
  } catch (error) {
    console.error('2FA verification error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Setup 2FA - Generate secret and QR code
router.post('/setup-2fa', isAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Generate secret
    const secret = speakeasy.generateSecret({
      name: `Auth2FA (${user.email})`,
      issuer: 'Auth2FA App'
    });
    
    // Store temporary secret (not activated yet)
    user.twoFactorTempSecret = secret.base32;
    await user.save();
    
    // Generate QR code
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);
    
    res.json({
      secret: secret.base32,
      qrCode: qrCodeUrl
    });
  } catch (error) {
    console.error('2FA setup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Enable 2FA - Verify and activate
router.post('/enable-2fa', isAuthenticated, async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ message: 'Token is required' });
    }
    
    const user = await User.findById(req.user._id);
    
    if (!user || !user.twoFactorTempSecret) {
      return res.status(400).json({ message: 'No 2FA setup in progress' });
    }
    
    // Verify the token with temporary secret
    const verified = speakeasy.totp.verify({
      secret: user.twoFactorTempSecret,
      encoding: 'base32',
      token: token,
      window: 2
    });
    
    if (!verified) {
      return res.status(401).json({ message: 'Invalid 2FA code' });
    }
    
    // Activate 2FA
    user.twoFactorSecret = user.twoFactorTempSecret;
    user.twoFactorTempSecret = null;
    user.twoFactorEnabled = true;
    await user.save();
    
    res.json({ message: '2FA enabled successfully' });
  } catch (error) {
    console.error('2FA enable error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Disable 2FA
router.post('/disable-2fa', isAuthenticated, async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ message: 'Token is required' });
    }
    
    const user = await User.findById(req.user._id);
    
    if (!user || !user.twoFactorEnabled) {
      return res.status(400).json({ message: '2FA is not enabled' });
    }
    
    // Verify the token before disabling
    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token: token,
      window: 2
    });
    
    if (!verified) {
      return res.status(401).json({ message: 'Invalid 2FA code' });
    }
    
    // Disable 2FA
    user.twoFactorSecret = null;
    user.twoFactorEnabled = false;
    await user.save();
    
    res.json({ message: '2FA disabled successfully' });
  } catch (error) {
    console.error('2FA disable error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user
router.get('/me', isAuthenticated, (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      email: req.user.email,
      twoFactorEnabled: req.user.twoFactorEnabled
    },
    isFullyAuthenticated: req.session.isFullyAuthenticated || false
  });
});

// Logout
router.post('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ message: 'Logout error' });
    }
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: 'Session destroy error' });
      }
      res.clearCookie('connect.sid');
      res.json({ message: 'Logged out successfully' });
    });
  });
});

module.exports = router;

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import './Auth.css';

const Verify2FA = () => {
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { verify2FA } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await verify2FA(token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleTokenChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setToken(value);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon">🔑</div>
          <h1>Two-Factor Authentication</h1>
          <p>Enter the 6-digit code from your authenticator app</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && (
            <div className="error-message">
              <span>⚠️</span>
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="token">Authentication Code</label>
            <input
              id="token"
              type="text"
              value={token}
              onChange={handleTokenChange}
              placeholder="000000"
              maxLength="6"
              className="token-input"
              autoComplete="off"
              autoFocus
              required
            />
            <small className="input-hint">6-digit code from your authenticator app</small>
          </div>

          <button type="submit" className="btn-primary" disabled={loading || token.length !== 6}>
            {loading ? (
              <>
                <span className="spinner"></span>
                Verifying...
              </>
            ) : (
              'Verify'
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p className="help-text">
            Lost access? Contact support for help recovering your account.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Verify2FA;

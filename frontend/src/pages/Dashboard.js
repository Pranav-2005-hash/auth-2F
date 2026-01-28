import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { authAPI } from '../api';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout, checkAuth } = useAuth();
  const navigate = useNavigate();
  const [showSetup2FA, setShowSetup2FA] = useState(false);
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [verificationToken, setVerificationToken] = useState('');
  const [disableToken, setDisableToken] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleSetup2FA = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await authAPI.setup2FA();
      setQrCode(response.data.qrCode);
      setSecret(response.data.secret);
      setShowSetup2FA(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to setup 2FA');
    } finally {
      setLoading(false);
    }
  };

  const handleEnable2FA = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await authAPI.enable2FA(verificationToken);
      setSuccess('2FA enabled successfully!');
      setShowSetup2FA(false);
      setVerificationToken('');
      await checkAuth();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to enable 2FA');
    } finally {
      setLoading(false);
    }
  };

  const handleDisable2FA = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await authAPI.disable2FA(disableToken);
      setSuccess('2FA disabled successfully!');
      setDisableToken('');
      await checkAuth();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to disable 2FA');
    } finally {
      setLoading(false);
    }
  };

  const handleTokenChange = (setter) => (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setter(value);
  };

  if (!user) return null;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <button onClick={handleLogout} className="btn-secondary">
          Logout
        </button>
      </div>

      <div className="dashboard-content">
        <div className="user-info-card">
          <div className="card-header">
            <h2>Account Information</h2>
          </div>
          <div className="card-body">
            <div className="info-row">
              <span className="info-label">Email:</span>
              <span className="info-value">{user.email}</span>
            </div>
            <div className="info-row">
              <span className="info-label">2FA Status:</span>
              <span className={`status-badge ${user.twoFactorEnabled ? 'enabled' : 'disabled'}`}>
                {user.twoFactorEnabled ? '✓ Enabled' : '✗ Disabled'}
              </span>
            </div>
          </div>
        </div>

        {error && (
          <div className="alert alert-error">
            <span>⚠️</span>
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            <span>✓</span>
            {success}
          </div>
        )}

        <div className="security-card">
          <div className="card-header">
            <h2>Two-Factor Authentication</h2>
          </div>
          <div className="card-body">
            {!user.twoFactorEnabled ? (
              <>
                {!showSetup2FA ? (
                  <div className="setup-intro">
                    <p className="description">
                      Add an extra layer of security to your account by enabling two-factor authentication.
                      You'll need an authenticator app like Google Authenticator or Authy.
                    </p>
                    <button onClick={handleSetup2FA} className="btn-primary" disabled={loading}>
                      {loading ? 'Setting up...' : 'Enable 2FA'}
                    </button>
                  </div>
                ) : (
                  <div className="setup-flow">
                    <div className="setup-step">
                      <h3>Step 1: Scan QR Code</h3>
                      <p>Open your authenticator app and scan this QR code:</p>
                      <div className="qr-code-container">
                        <img src={qrCode} alt="2FA QR Code" />
                      </div>
                    </div>

                    <div className="setup-step">
                      <h3>Step 2: Enter Secret (Optional)</h3>
                      <p>Or manually enter this secret key:</p>
                      <div className="secret-code">
                        <code>{secret}</code>
                      </div>
                    </div>

                    <div className="setup-step">
                      <h3>Step 3: Verify Code</h3>
                      <p>Enter the 6-digit code from your authenticator app:</p>
                      <form onSubmit={handleEnable2FA}>
                        <input
                          type="text"
                          value={verificationToken}
                          onChange={handleTokenChange(setVerificationToken)}
                          placeholder="000000"
                          maxLength="6"
                          className="token-input"
                          autoComplete="off"
                          required
                        />
                        <div className="button-group">
                          <button
                            type="button"
                            onClick={() => setShowSetup2FA(false)}
                            className="btn-secondary"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="btn-primary"
                            disabled={loading || verificationToken.length !== 6}
                          >
                            {loading ? 'Verifying...' : 'Enable 2FA'}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="disable-2fa">
                <p className="description">
                  Two-factor authentication is currently enabled for your account.
                </p>
                <form onSubmit={handleDisable2FA} className="disable-form">
                  <label htmlFor="disableToken">
                    Enter your 2FA code to disable:
                  </label>
                  <input
                    id="disableToken"
                    type="text"
                    value={disableToken}
                    onChange={handleTokenChange(setDisableToken)}
                    placeholder="000000"
                    maxLength="6"
                    className="token-input"
                    autoComplete="off"
                    required
                  />
                  <button
                    type="submit"
                    className="btn-danger"
                    disabled={loading || disableToken.length !== 6}
                  >
                    {loading ? 'Disabling...' : 'Disable 2FA'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

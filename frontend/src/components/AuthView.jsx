import React, { useState, useEffect } from 'react';
import { LogIn, UserPlus, AlertCircle } from 'lucide-react';
import { fetchUsers, fetchUserByUsername, createUser } from '../services/api';

export default function AuthView({ onLogin }) {
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'register'
  
  // Login Form State
  const [loginUsername, setLoginUsername] = useState('');
  const [existingUsers, setExistingUsers] = useState([]);
  
  // Register Form State
  const [regUsername, setRegUsername] = useState('');
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regBio, setRegBio] = useState('');
  
  // UI Status
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch registered users to provide easy one-click login if available
    const loadUsers = async () => {
      try {
        const res = await fetchUsers();
        if (res.data && Array.isArray(res.data)) {
          setExistingUsers(res.data);
          if (res.data.length > 0 && !loginUsername) {
            setLoginUsername(res.data[0].username);
          }
        }
      } catch (err) {
        console.warn('Could not fetch existing users:', err.message);
      }
    };
    loadUsers();
  }, []);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginUsername.trim()) {
      setError('Please enter your username.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // First check if user exists in existingUsers list
      const matched = existingUsers.find(
        (u) => u.username.toLowerCase() === loginUsername.trim().toLowerCase()
      );
      if (matched) {
        onLogin(matched);
        return;
      }

      // Try fetching by username from user-service
      const res = await fetchUserByUsername(loginUsername.trim().toLowerCase());
      if (res.data && res.data.id) {
        onLogin(res.data);
      } else {
        setError('User not found. Please check your username or register a new account.');
      }
    } catch (err) {
      // Fallback: If gateway is offline or user not found
      if (err.response?.status === 404) {
        setError(`User '@${loginUsername}' not found. Please register below.`);
      } else {
        // Allow fallback offline login for dev if needed
        const offlineUser = {
          id: 1,
          username: loginUsername.trim().toLowerCase(),
          fullName: loginUsername.trim(),
          email: `${loginUsername.trim().toLowerCase()}@example.com`,
          avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${loginUsername.trim()}`,
          bio: 'Community member',
        };
        onLogin(offlineUser);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!regUsername.trim() || !regFullName.trim() || !regEmail.trim()) {
      setError('Please fill in username, full name, and email.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        username: regUsername.toLowerCase().trim(),
        fullName: regFullName.trim(),
        email: regEmail.trim(),
        bio: regBio.trim(),
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${regUsername.trim()}`,
      };
      const res = await createUser(payload);
      onLogin(res.data);
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to create user.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        {/* Simple Brand Header */}
        <div className="auth-header">
          <h1>Social App</h1>
          <p>Simple social microservices platform</p>
        </div>

        {/* Tab Switcher */}
        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('login');
              setError('');
            }}
          >
            <LogIn size={16} />
            <span>Login</span>
          </button>
          <button
            type="button"
            className={`auth-tab ${activeTab === 'register' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('register');
              setError('');
            }}
          >
            <UserPlus size={16} />
            <span>Register</span>
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="alert-box error">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Login Tab Content */}
        {activeTab === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Username</label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter username (e.g. alex_dev)"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                required
                autoFocus
              />
            </div>

            {existingUsers.length > 0 && (
              <div className="quick-select-section">
                <span className="quick-select-label">Or select existing account:</span>
                <div className="quick-users-list">
                  {existingUsers.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      className={`quick-user-chip ${loginUsername === u.username ? 'selected' : ''}`}
                      onClick={() => setLoginUsername(u.username)}
                    >
                      <img
                        src={u.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.username}`}
                        alt={u.username}
                      />
                      <span>@{u.username}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              <LogIn size={16} />
              <span>{loading ? 'Logging in...' : 'Log In'}</span>
            </button>

            <div className="auth-footer-prompt">
              Don't have an account?{' '}
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setActiveTab('register');
                  setError('');
                }}
              >
                Register here
              </button>
            </div>
          </form>
        ) : (
          /* Register Tab Content */
          <form onSubmit={handleRegisterSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Username *</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. john_doe"
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. John Doe"
                value={regFullName}
                onChange={(e) => setRegFullName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email *</label>
              <input
                type="email"
                className="form-control"
                placeholder="e.g. john@example.com"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Bio (Optional)</label>
              <input
                type="text"
                className="form-control"
                placeholder="A short line about you"
                value={regBio}
                onChange={(e) => setRegBio(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              <UserPlus size={16} />
              <span>{loading ? 'Registering...' : 'Register & Enter'}</span>
            </button>

            <div className="auth-footer-prompt">
              Already have an account?{' '}
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setActiveTab('login');
                  setError('');
                }}
              >
                Log In
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

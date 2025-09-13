import React, { useState } from 'react';
import './AdminLogin.css';

const AdminLogin = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Coba akses endpoint admin dengan password
      const response = await fetch('http://localhost:4000/api/admin/classes', {
        headers: {
          'Authorization': password
        }
      });

      if (response.ok) {
        onLogin(password);
      } else {
        setError('Password admin salah');
      }
    } catch (error) {
      setError('Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login">
      <div className="login-container">
        <h2>🔐 Admin Login</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Password Admin:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password admin"
              required
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button type="submit" disabled={loading}>
            {loading ? 'Loading...' : 'Login'}
          </button>
        </form>
        <div className="login-info">
          <p>🔒 Password default: <code>admin123</code></p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
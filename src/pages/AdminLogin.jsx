import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const AdminLogin = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/admin/api/login', {
        admin_username: username,
        admin_password: password,
      });
      if (res.data.success) {
        navigate('/admin/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Invalid admin credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hero-section" style={{
      height: '90vh',
      background: 'linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), url(https://assets.nflxext.com/ffe/siteui/vlv3/f841d4c7-10e1-40af-bcae-07a3f8dc141a/f6d7434e-d6de-4185-a6d4-c77a2d08737b/US-en-20220502-popsignuptwoweeks-perspective_alpha_website_medium.jpg) no-repeat center center/cover'
    }}>
      <div style={{
        background: 'rgba(0,0,0,0.85)',
        padding: '60px',
        borderRadius: '8px',
        width: '100%',
        maxWidth: '420px',
        border: '1px solid #333',
        boxShadow: '0 8px 32px rgba(0,0,0,0.6)'
      }}>
        {/* Admin badge */}
        <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{
            background: '#e50914',
            color: 'white',
            fontSize: '0.7rem',
            fontWeight: '700',
            letterSpacing: '0.1em',
            padding: '3px 8px',
            borderRadius: '4px',
            textTransform: 'uppercase'
          }}>Admin</span>
        </div>

        <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Admin Portal</h2>
        <p style={{ color: '#888', marginBottom: '2rem', fontSize: '0.9rem' }}>Sign in with your admin credentials</p>

        {error && (
          <div style={{
            background: 'rgba(229,9,20,0.15)',
            border: '1px solid #e50914',
            color: '#ff6b6b',
            padding: '12px 16px',
            borderRadius: '6px',
            marginBottom: '16px',
            fontSize: '0.9rem'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Admin Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="form-input"
            autoComplete="username"
          />
          <input
            type="password"
            placeholder="Admin Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="form-input"
            autoComplete="current-password"
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '1rem', marginTop: '0.5rem', fontSize: '1rem', opacity: loading ? 0.7 : 1 }}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Lock } from 'lucide-react';
import api from '../api/axios';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Initialize theme on login page load
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await api.post('/login', 
        new URLSearchParams({ username, password }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );

      localStorage.setItem('token', response.data.access_token);
      localStorage.setItem('role', response.data.role);
      localStorage.setItem('username', response.data.username);

      // Decode JWT to get doctor_id
      const token = response.data.access_token;
      const payload = JSON.parse(atob(token.split('.')[1]));
      const doctorId = payload.doctor_id || '';
      
      let resolvedDoctorId = doctorId;
      if (response.data.role === 'Doctor') {
        try {
          const docsRes = await api.get('/doctors/');
          const doctorsList = docsRes.data || [];
          const userLower = response.data.username.toLowerCase();
          const matched = doctorsList.find(d => 
            d.name.toLowerCase().includes(userLower)
          );
          if (matched) {
            resolvedDoctorId = matched.doctor_id;
            console.log("Resolved correct doctor_id mapping:", resolvedDoctorId);
          } else {
            if (userLower === 'jeeban') resolvedDoctorId = 1;
            else if (userLower === 'satyajit') resolvedDoctorId = 4;
          }
        } catch (resolveErr) {
          console.error("Could not resolve doctor_id dynamically:", resolveErr);
        }
      }
      localStorage.setItem('doctor_id', resolvedDoctorId);

      if (response.data.role === 'Admin') {
        navigate('/admin-dashboard');
      } else if (response.data.role === 'Doctor') {
        navigate('/doctor-dashboard');
      } else if (response.data.role === 'Receptionist') {
        navigate('/receptionist-dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mesh-gradient-bg" style={{
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      width: '100%',
      position: 'relative',
    }}>
      {/* Mesh Gradient blobs */}
      <div className="mesh-blob blob-1" />
      <div className="mesh-blob blob-2" />
      <div className="mesh-blob blob-3" />

      {/* Main Glass Login Card */}
      <div className="glass-panel fade-in login-card">
        {/* Branding header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--primary-500), var(--primary-700))',
            width: '64px',
            height: '64px',
            borderRadius: '16px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem',
            color: 'white',
            boxShadow: '0 10px 20px rgba(139, 92, 246, 0.2)',
            marginBottom: '1rem'
          }}>
            🏥
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--surface-900)', letterSpacing: '-0.025em' }}>Welcome back</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', marginTop: '0.5rem' }}>Please enter your details to sign in</p>
        </div>

        {window.location.hostname === '127.0.0.1' && (
          <div style={{ 
            backgroundColor: 'rgba(245, 158, 11, 0.08)',
            border: '1px solid rgba(245, 158, 11, 0.2)',
            color: '#d97706',
            padding: '12px 16px',
            borderRadius: '12px',
            fontSize: '0.825rem',
            fontWeight: '600',
            marginBottom: '1.5rem',
            lineHeight: '1.4'
          }}>
            ⚠️ <strong>CORS Configuration Note:</strong> Please access via <a href={`http://localhost:${window.location.port}`} style={{ color: '#b45309', textDecoration: 'underline', fontWeight: '700' }}>http://localhost:{window.location.port}</a> to prevent strict backend CORS policies from blocking authentication requests.
          </div>
        )}

        {error && (
          <div style={{ 
            backgroundColor: 'rgba(239, 68, 68, 0.08)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: '#dc2626',
            padding: '12px 16px',
            borderRadius: '12px',
            fontSize: '0.875rem',
            fontWeight: '600',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="form-input"
                placeholder="Enter your username"
                required
                style={{ paddingLeft: '44px' }}
              />
              <span style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                <User size={18} />
              </span>
            </div>
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label">Password</label>
              <a href="#" style={{ fontSize: '0.825rem', color: 'var(--primary-500)', textDecoration: 'none', fontWeight: '600' }} onClick={(e) => e.preventDefault()}>Forgot password?</a>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
                placeholder="••••••••"
                required
                style={{ paddingLeft: '44px', paddingRight: '44px' }}
              />
              <span style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                <Lock size={18} />
              </span>
              <span
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '16px',
                  top: '13px',
                  cursor: 'pointer',
                  userSelect: 'none',
                  color: 'var(--text-muted)',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '4px 0 8px' }}>
            <input type="checkbox" id="remember-me" style={{
              accentColor: 'var(--primary-500)',
              width: '16px',
              height: '16px',
              cursor: 'pointer'
            }} />
            <label htmlFor="remember-me" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', cursor: 'pointer', userSelect: 'none' }}>Remember this device</label>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={isLoading}
            style={{ 
              width: '100%', 
              padding: '14px',
              fontSize: '1rem',
              opacity: isLoading ? 0.8 : 1,
              cursor: isLoading ? 'not-allowed' : 'pointer'
            }}
          >
            {isLoading ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                <span className="pulse" style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'white' }}/>
                <span>Authenticating...</span>
              </div>
            ) : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
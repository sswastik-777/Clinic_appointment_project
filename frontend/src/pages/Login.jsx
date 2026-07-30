import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Lock } from 'lucide-react';
import api from '../api/axios';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState('');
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

  const getPasswordStrength = (pass) => {
    if (!pass) return '';
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (pass.length < 6) return 'Weak';
    if (score <= 2) return 'Weak';
    if (score <= 4) return 'Medium';
    return 'Strong';
  };

  const handlePasswordChange = (val) => {
    setPassword(val);
    setPasswordStrength(getPasswordStrength(val));
    if (fieldErrors.password) {
      setFieldErrors(prev => ({ ...prev, password: '' }));
    }
  };

  const handleUsernameChange = (val) => {
    setUsername(val);
    if (fieldErrors.username) {
      setFieldErrors(prev => ({ ...prev, username: '' }));
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (isLoading) return; // Prevent duplicate requests
    setError('');
    setFieldErrors({});
    setIsLoading(true);

    const errors = {};
    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      errors.username = 'Username is required';
    } else if (trimmedUsername.length < 3) {
      errors.username = 'Username must be at least 3 characters';
    } else if (trimmedUsername.length > 30) {
      errors.username = 'Username must be less than 30 characters';
    } else if (/\s/.test(trimmedUsername)) {
      errors.username = 'Username cannot contain spaces';
    } else if (!/^[a-zA-Z0-9_-]+$/.test(trimmedUsername)) {
      errors.username = 'Username can only contain letters, numbers, underscores, and hyphens';
    }

    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    } else {
      const passwordErrors = [];
      if (!/[A-Z]/.test(password)) passwordErrors.push('one uppercase letter');
      if (!/[a-z]/.test(password)) passwordErrors.push('one lowercase letter');
      if (!/[0-9]/.test(password)) passwordErrors.push('one number');
      if (!/[^A-Za-z0-9]/.test(password)) passwordErrors.push('one special character');
      
      if (passwordErrors.length > 0) {
        errors.password = `Password must contain at least: ${passwordErrors.join(', ')}`;
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setIsLoading(false);
      return;
    }

    try {
      const response = await api.post('/login', 
        new URLSearchParams({ username: trimmedUsername, password }),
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
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials and try again.');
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
                onChange={(e) => handleUsernameChange(e.target.value)}
                className="form-input"
                placeholder="Enter your username"
                style={{ 
                  paddingLeft: '44px',
                  borderColor: fieldErrors.username ? 'var(--danger-500)' : ''
                }}
              />
              <span style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                <User size={18} />
              </span>
            </div>
            {fieldErrors.username && (
              <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>❌</span> {fieldErrors.username}
              </div>
            )}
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
                onChange={(e) => handlePasswordChange(e.target.value)}
                className="form-input"
                placeholder="••••••••"
                style={{ 
                  paddingLeft: '44px', 
                  paddingRight: '44px',
                  borderColor: fieldErrors.password ? 'var(--danger-500)' : ''
                }}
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
            {fieldErrors.password && (
              <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>❌</span> {fieldErrors.password}
              </div>
            )}
            {password && (
              <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Password Strength:</span>
                  <span style={{ 
                    fontSize: '0.8rem', 
                    fontWeight: 'bold', 
                    color: passwordStrength === 'Strong' ? 'var(--success-500)' : passwordStrength === 'Medium' ? 'var(--warning-500)' : 'var(--danger-500)' 
                  }}>
                    {passwordStrength}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '2px', width: '100%', height: '4px', borderRadius: '2px', overflow: 'hidden', backgroundColor: 'rgba(0,0,0,0.1)' }}>
                  <div style={{ flex: '1', backgroundColor: passwordStrength === 'Weak' || passwordStrength === 'Medium' || passwordStrength === 'Strong' ? 'var(--danger-500)' : 'transparent' }} />
                  <div style={{ flex: '1', backgroundColor: passwordStrength === 'Medium' || passwordStrength === 'Strong' ? 'var(--warning-500)' : 'transparent' }} />
                  <div style={{ flex: '1', backgroundColor: passwordStrength === 'Strong' ? 'var(--success-500)' : 'transparent' }} />
                </div>
              </div>
            )}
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
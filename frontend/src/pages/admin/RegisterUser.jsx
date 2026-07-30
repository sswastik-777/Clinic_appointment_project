import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function RegisterUser() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    full_name: '',
    role: 'Doctor',
    email: '',
    phone: '',
    gender: 'Male',
    specialization: '',
    department: '',
    experience: 0
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const emailRef = useRef(null);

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Check password strength dynamically
    if (name === 'password') {
      setPasswordStrength(getPasswordStrength(value));
    }

    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    // Username validation
    const trimmedUsername = formData.username.trim();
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

    // Password validation
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    } else {
      const passwordErrors = [];
      if (!/[A-Z]/.test(formData.password)) passwordErrors.push('one uppercase letter');
      if (!/[a-z]/.test(formData.password)) passwordErrors.push('one lowercase letter');
      if (!/[0-9]/.test(formData.password)) passwordErrors.push('one number');
      if (!/[^A-Za-z0-9]/.test(formData.password)) passwordErrors.push('one special character');
      
      if (passwordErrors.length > 0) {
        errors.password = `Password must contain at least: ${passwordErrors.join(', ')}`;
      }
    }

    // Confirm Password validation
    if (!confirmPassword) {
      errors.confirmPassword = 'Confirm Password is required';
    } else if (confirmPassword !== formData.password) {
      errors.confirmPassword = 'Passwords do not match';
    }

    // Full Name validation
    const trimmedName = formData.full_name.trim();
    if (!trimmedName) {
      errors.full_name = 'Full Name is required';
    } else if (/\s\s+/.test(formData.full_name)) {
      errors.full_name = 'Full Name cannot contain multiple consecutive spaces';
    } else if (!/^[a-zA-Z\s.\-']+$/.test(trimmedName)) {
      errors.full_name = 'Full Name contains invalid characters (letters, spaces, hyphens, periods, and apostrophes only)';
    }

    // Email validation
    const trimmedEmail = formData.email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Invalid email format';
    }

    // Phone validation
    const rawPhone = formData.phone;
    if (!rawPhone) {
      errors.phone = 'Phone number is required';
    } else if (!/^\d+$/.test(rawPhone)) {
      errors.phone = 'Phone number must contain digits only';
    } else if (rawPhone.length < 10 || rawPhone.length > 15) {
      errors.phone = 'Phone number must be between 10 and 15 digits long';
    }

    // Doctor specific validations
    if (formData.role === 'Doctor') {
      if (!formData.specialization.trim()) {
        errors.specialization = 'Specialization is required';
      }
      if (!formData.department.trim()) {
        errors.department = 'Department is required';
      }
      if (formData.experience === '' || formData.experience === null || formData.experience < 0) {
        errors.experience = 'Experience must be a positive integer';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setError('');
    setSuccess('');
    setFieldErrors({});

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const payload = {
        ...formData,
        username: formData.username.trim(),
        full_name: formData.full_name.trim().replace(/\s+/g, ' '),
        email: formData.email.trim(),
        phone: formData.phone.trim()
      };

      if (payload.role === 'Receptionist') {
        delete payload.gender;
        delete payload.specialization;
        delete payload.department;
        delete payload.experience;
      } else {
        payload.specialization = payload.specialization.trim();
        payload.department = payload.department.trim();
        payload.experience = parseInt(payload.experience, 10) || 0;
      }

      await api.post('/register', payload);
      setSuccess(`User "${payload.username}" created successfully!`);
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: `User "${payload.username}" registered successfully!`, type: 'success' }
      }));
      setFormData({
        username: '',
        password: '',
        full_name: '',
        role: 'Doctor',
        email: '',
        phone: '',
        gender: 'Male',
        specialization: '',
        department: '',
        experience: 0
      });
      setConfirmPassword('');
      setPasswordStrength('');
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to register user.';
      setError(errMsg);

      const backendErrors = {};
      if (typeof errMsg === 'string') {
        if (errMsg.toLowerCase().includes('username already exists')) {
          backendErrors.username = 'Username already exists';
        }
        if (errMsg.toLowerCase().includes('email already exists')) {
          backendErrors.email = 'Email already registered.';
          // Auto-focus the email field so the user can correct it immediately
          setTimeout(() => emailRef.current?.focus(), 0);
        }
        if (errMsg.toLowerCase().includes('phone already exists')) {
          backendErrors.phone = 'Phone number already exists';
        }
      }
      setFieldErrors(backendErrors);

      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: errMsg.toLowerCase().includes('email already exists') ? '❌ Email already registered.' : errMsg, type: 'error' }
      }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--surface-900)', margin: 0 }}>Register New User</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>Add a new Doctor or Receptionist account to the clinic system</p>
      </div>

      {error && (
        <div className="alert alert-error">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="alert alert-success">
          <span>✓</span>
          <span>{success}</span>
        </div>
      )}
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Credentials Grid */}
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Username *</label>
            <input 
              type="text" 
              name="username" 
              value={formData.username} 
              onChange={handleChange} 
              className="form-input"
              placeholder="e.g. johndoe"
              style={{ borderColor: fieldErrors.username ? 'var(--danger-500)' : '' }}
            />
            {fieldErrors.username && (
              <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>❌</span> {fieldErrors.username}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Password *</label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password} 
                onChange={handleChange} 
                className="form-input"
                placeholder="••••••••"
                style={{ 
                  paddingRight: '44px',
                  borderColor: fieldErrors.password ? 'var(--danger-500)' : ''
                }}
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '12px',
                  cursor: 'pointer',
                  userSelect: 'none',
                  color: '#94a3b8',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                {showPassword ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                )}
              </span>
            </div>
            {fieldErrors.password && (
              <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>❌</span> {fieldErrors.password}
              </div>
            )}
            {formData.password && (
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

          <div className="form-group">
            <label className="form-label">Confirm Password *</label>
            <input 
              type="password"
              name="confirmPassword"
              value={confirmPassword} 
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (fieldErrors.confirmPassword) {
                  setFieldErrors(prev => ({ ...prev, confirmPassword: '' }));
                }
              }} 
              className="form-input"
              placeholder="••••••••"
              style={{ borderColor: fieldErrors.confirmPassword ? 'var(--danger-500)' : '' }}
            />
            {fieldErrors.confirmPassword && (
              <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>❌</span> {fieldErrors.confirmPassword}
              </div>
            )}
          </div>
        </div>

        {/* Profile Details Grid */}
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input 
              type="text" 
              name="full_name" 
              value={formData.full_name} 
              onChange={handleChange} 
              className="form-input"
              placeholder="Dr. John Doe"
              style={{ borderColor: fieldErrors.full_name ? 'var(--danger-500)' : '' }}
            />
            {fieldErrors.full_name && (
              <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>❌</span> {fieldErrors.full_name}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Role *</label>
            <select 
              name="role" 
              value={formData.role} 
              onChange={handleChange} 
              required 
              className="form-select"
            >
              <option value="Doctor">Doctor</option>
              <option value="Receptionist">Receptionist</option>
            </select>
          </div>
        </div>

        {/* Contact Info Grid */}
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input 
              ref={emailRef}
              type="email" 
              name="email" 
              value={formData.email} 
              onChange={handleChange} 
              className="form-input"
              placeholder="name@example.com"
              style={{ borderColor: fieldErrors.email ? 'var(--danger-500)' : '' }}
            />
            {fieldErrors.email && (
              <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>❌</span> {fieldErrors.email}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number *</label>
            <input 
              type="text" 
              name="phone" 
              value={formData.phone} 
              onChange={handleChange} 
              className="form-input"
              placeholder="e.g. 5551234567"
              style={{ borderColor: fieldErrors.phone ? 'var(--danger-500)' : '' }}
            />
            {fieldErrors.phone && (
              <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>❌</span> {fieldErrors.phone}
              </div>
            )}
          </div>
        </div>

        {/* Doctor-Specific Details */}
        {formData.role === 'Doctor' && (
          <div style={{ 
            backgroundColor: '#faf5ff', 
            border: '1px solid #f3e8ff', 
            borderRadius: '16px', 
            padding: '24px', 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '16px',
            marginTop: '10px'
          }}>
            <h4 style={{ color: '#6b21a8', fontSize: '0.95rem', fontWeight: '700', marginBottom: '4px' }}>🩺 Medical Staff Configuration</h4>
            
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Gender *</label>
                <select 
                  name="gender" 
                  value={formData.gender} 
                  onChange={handleChange} 
                  required
                  className="form-select"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Specialization *</label>
                <input 
                  type="text" 
                  name="specialization" 
                  value={formData.specialization} 
                  onChange={handleChange} 
                  className="form-input"
                  placeholder="e.g. Cardiology"
                  style={{ borderColor: fieldErrors.specialization ? 'var(--danger-500)' : '' }}
                />
                {fieldErrors.specialization && (
                  <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>❌</span> {fieldErrors.specialization}
                  </div>
                )}
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Department *</label>
                <input 
                  type="text" 
                  name="department" 
                  value={formData.department} 
                  onChange={handleChange} 
                  className="form-input"
                  placeholder="e.g. Cardiology Clinic"
                  style={{ borderColor: fieldErrors.department ? 'var(--danger-500)' : '' }}
                />
                {fieldErrors.department && (
                  <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>❌</span> {fieldErrors.department}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Experience (Years) *</label>
                <input 
                  type="number" 
                  name="experience" 
                  value={formData.experience} 
                  onChange={handleChange} 
                  min="0"
                  className="form-input"
                  placeholder="e.g. 5"
                  style={{ borderColor: fieldErrors.experience ? 'var(--danger-500)' : '' }}
                />
                {fieldErrors.experience && (
                  <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>❌</span> {fieldErrors.experience}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <button 
          type="submit" 
          className="btn btn-primary"
          disabled={isLoading}
          style={{ 
            padding: '14px', 
            fontSize: '1rem', 
            marginTop: '10px',
            opacity: isLoading ? 0.8 : 1,
            cursor: isLoading ? 'not-allowed' : 'pointer'
          }}
        >
          {isLoading ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
              <span className="pulse" style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'white' }}/>
              <span>Creating Account...</span>
            </div>
          ) : 'Create Staff Account'}
        </button>
      </form>
    </div>
  );
}
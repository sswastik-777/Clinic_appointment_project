import { useState } from 'react';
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
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const payload = { ...formData };
      if (payload.role === 'Receptionist') {
        delete payload.gender;
        delete payload.specialization;
        delete payload.department;
        delete payload.experience;
      }

      await api.post('/register', payload);
      setSuccess(`User "${formData.username}" created successfully!`);
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: `User "${formData.username}" registered successfully!`, type: 'success' }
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
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to register user.';
      setError(errMsg);
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: errMsg, type: 'error' }
      }));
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
              required 
              className="form-input"
              placeholder="e.g. johndoe"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password *</label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password} 
                onChange={handleChange} 
                required 
                className="form-input"
                placeholder="••••••••"
                style={{ paddingRight: '44px' }}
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
              required 
              className="form-input"
              placeholder="Dr. John Doe"
            />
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
            <label className="form-label">Email Address</label>
            <input 
              type="email" 
              name="email" 
              value={formData.email} 
              onChange={handleChange} 
              className="form-input"
              placeholder="name@example.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input 
              type="text" 
              name="phone" 
              value={formData.phone} 
              onChange={handleChange} 
              className="form-input"
              placeholder="+1 (555) 000-0000"
            />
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
                  required
                  className="form-input"
                  placeholder="e.g. Cardiology"
                />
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
                  required
                  className="form-input"
                  placeholder="e.g. Cardiology Clinic"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Experience (Years) *</label>
                <input 
                  type="number" 
                  name="experience" 
                  value={formData.experience} 
                  onChange={handleChange} 
                  required
                  min="0"
                  className="form-input"
                  placeholder="e.g. 5"
                />
              </div>
            </div>
          </div>
        )}

        <button 
          type="submit" 
          className="btn btn-primary"
          style={{ 
            padding: '14px', 
            fontSize: '1rem', 
            marginTop: '10px'
          }}
        >
          Create Staff Account
        </button>
      </form>
    </div>
  );
}
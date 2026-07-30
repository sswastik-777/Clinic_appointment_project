import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function RegisterPatient() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    full_name: '',
    gender: '',
    dob: '',
    phone: '',
    email: '',
    address: '',
    blood_group: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};

    // Full Name
    const trimmedName = formData.full_name.trim();
    if (!trimmedName) {
      errors.full_name = 'Full Name is required';
    } else if (/\s\s+/.test(formData.full_name)) {
      errors.full_name = 'Full Name cannot contain multiple consecutive spaces';
    } else if (!/^[a-zA-Z\s.\-']+$/.test(trimmedName)) {
      errors.full_name = 'Full Name contains invalid characters (letters, spaces, hyphens, periods, apostrophes only)';
    }

    // Gender
    if (!formData.gender) {
      errors.gender = 'Gender is required';
    }

    // Date of Birth
    if (!formData.dob) {
      errors.dob = 'Date of Birth is required';
    } else {
      const dobDate = new Date(formData.dob);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (dobDate > today) {
        errors.dob = 'Date of Birth cannot be in the future';
      }
      if (isNaN(dobDate.getTime())) {
        errors.dob = 'Invalid date format';
      }
    }

    // Phone
    const rawPhone = formData.phone.trim();
    if (!rawPhone) {
      errors.phone = 'Phone number is required';
    } else if (!/^\d+$/.test(rawPhone)) {
      errors.phone = 'Phone number must contain digits only (no letters or symbols)';
    } else if (rawPhone.length < 10 || rawPhone.length > 15) {
      errors.phone = 'Phone number must be between 10 and 15 digits';
    }

    // Email (optional)
    const trimmedEmail = formData.email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Invalid email format';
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

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const payload = {
        full_name: formData.full_name.trim().replace(/\s+/g, ' '),
        gender: formData.gender,
        dob: formData.dob,
        phone: formData.phone.trim(),
        email: formData.email.trim() || null,
        address: formData.address.trim() || null,
        blood_group: formData.blood_group || null
      };

      await api.post('/patients/', payload);
      setSuccess('Patient registered successfully!');
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: '✅ Patient Registered Successfully', type: 'success' }
      }));
      setFormData({ full_name: '', gender: '', dob: '', phone: '', email: '', address: '', blood_group: '' });
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to register patient.';
      setError(errMsg);

      // Map backend errors to specific fields
      const backendErrors = {};
      if (typeof errMsg === 'string') {
        if (errMsg.toLowerCase().includes('phone')) backendErrors.phone = errMsg;
        if (errMsg.toLowerCase().includes('email')) backendErrors.email = errMsg;
        if (errMsg.toLowerCase().includes('name')) backendErrors.full_name = errMsg;
      }
      if (Object.keys(backendErrors).length) setFieldErrors(backendErrors);

      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: errMsg, type: 'error' }
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--surface-900)', margin: 0 }}>Register New Patient</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>Add a new patient record to the clinic medical registry</p>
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
        
        {/* Name and Gender Row */}
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input 
              type="text" 
              name="full_name" 
              value={formData.full_name} 
              onChange={handleChange} 
              className="form-input"
              placeholder="e.g. Jane Doe"
              style={{ borderColor: fieldErrors.full_name ? 'var(--danger-500)' : '' }}
            />
            {fieldErrors.full_name && (
              <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>❌</span> {fieldErrors.full_name}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Gender *</label>
            <select 
              name="gender" 
              value={formData.gender} 
              onChange={handleChange} 
              className="form-select"
              style={{ borderColor: fieldErrors.gender ? 'var(--danger-500)' : '' }}
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            {fieldErrors.gender && (
              <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>❌</span> {fieldErrors.gender}
              </div>
            )}
          </div>
        </div>

        {/* Date of Birth and Blood Group Row */}
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Date of Birth *</label>
            <input 
              type="date" 
              name="dob" 
              value={formData.dob} 
              onChange={handleChange} 
              max={todayStr}
              className="form-input"
              style={{ borderColor: fieldErrors.dob ? 'var(--danger-500)' : '' }}
            />
            {fieldErrors.dob && (
              <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>❌</span> {fieldErrors.dob}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Blood Group</label>
            <select 
              name="blood_group" 
              value={formData.blood_group} 
              onChange={handleChange}
              className="form-select"
            >
              <option value="">Select Blood Group</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
            </select>
          </div>
        </div>

        {/* Phone and Email Row */}
        <div className="form-grid">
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

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input 
              type="email" 
              name="email" 
              value={formData.email} 
              onChange={handleChange} 
              className="form-input"
              placeholder="jane.doe@example.com"
              style={{ borderColor: fieldErrors.email ? 'var(--danger-500)' : '' }}
            />
            {fieldErrors.email && (
              <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>❌</span> {fieldErrors.email}
              </div>
            )}
          </div>
        </div>

        {/* Address */}
        <div className="form-group">
          <label className="form-label">Home Address</label>
          <textarea 
            name="address" 
            value={formData.address} 
            onChange={handleChange} 
            className="form-textarea"
            placeholder="123 Health Ave, Medical City, MC 90210"
          />
        </div>

        <button 
          type="submit" 
          className="btn btn-success" 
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
              <span>Registering Patient...</span>
            </div>
          ) : 'Register Patient'}
        </button>
      </form>
    </div>
  );
}
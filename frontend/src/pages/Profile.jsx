import { useState, useEffect } from 'react';

export default function Profile() {
  const username = localStorage.getItem('username') || 'User';
  const role = localStorage.getItem('role') || 'Staff';
  
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    avatar: ''
  });
  
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    // Load local storage profile data
    const savedProfile = localStorage.getItem(`profile_${username}`);
    if (savedProfile) {
      try {
        setFormData(JSON.parse(savedProfile));
      } catch (e) {
        initializeDefault();
      }
    } else {
      initializeDefault();
    }
  }, [username]);

  const initializeDefault = () => {
    setFormData({
      full_name: username.charAt(0).toUpperCase() + username.slice(1) + ' Nayak',
      email: `${username.toLowerCase()}@clinic.com`,
      phone: '+1 (555) 019-2834',
      avatar: ''
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError('Image file must be under 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, avatar: reader.result }));
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const validateProfile = () => {
    const errors = {};

    const trimmedName = formData.full_name.trim();
    if (!trimmedName) {
      errors.full_name = 'Full Name is required';
    } else if (!/^[a-zA-Z\s.\-']+$/.test(trimmedName)) {
      errors.full_name = 'Full Name contains invalid characters';
    }

    const trimmedEmail = formData.email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Invalid email format';
    }

    const rawPhone = formData.phone.trim();
    if (!rawPhone) {
      errors.phone = 'Phone number is required';
    } else if (rawPhone.replace(/[^\d]/g, '').length < 7) {
      errors.phone = 'Phone number is too short';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    setFieldErrors({});

    if (!validateProfile()) return;
    
    try {
      localStorage.setItem(`profile_${username}`, JSON.stringify(formData));
      setSuccess('Profile updated successfully!');
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: 'Profile updated successfully!', type: 'success' }
      }));
      
      // Dispatch custom event to notify DashboardLayout navbar of changes
      window.dispatchEvent(new Event('profileUpdated'));
    } catch (err) {
      setError('Failed to save profile changes.');
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: 'Failed to save profile changes.', type: 'error' }
      }));
    }
  };

  const handleCancel = () => {
    const savedProfile = localStorage.getItem(`profile_${username}`);
    if (savedProfile) {
      setFormData(JSON.parse(savedProfile));
    } else {
      initializeDefault();
    }
    setSuccess('');
    setError('');
    setFieldErrors({});
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--surface-900)', margin: 0 }}>My Profile</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>Manage your profile information and picture settings</p>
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

      <div className="profile-grid">
        
        {/* Left Card: Avatar Uploader */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', gap: '20px', textAlign: 'center' }}>
          <div style={{ position: 'relative' }}>
            {formData.avatar ? (
              <img 
                src={formData.avatar} 
                alt="Profile Avatar" 
                style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '4px solid var(--primary-100)',
                  boxShadow: '0 8px 20px rgba(139, 92, 246, 0.15)'
                }}
              />
            ) : (
              <div style={{
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #a78bfa, #8b5cf6)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '2.5rem',
                border: '4px solid var(--primary-100)',
                boxShadow: '0 8px 20px rgba(139, 92, 246, 0.15)'
              }}>
                {getInitials(formData.full_name)}
              </div>
            )}
            
            <label htmlFor="avatar-upload" style={{
              position: 'absolute',
              bottom: '0',
              right: '0',
              backgroundColor: '#8b5cf6',
              color: 'white',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)',
              border: '2px solid white'
            }}>
              📷
            </label>
            <input 
              id="avatar-upload" 
              type="file" 
              accept="image/*" 
              onChange={handleImageUpload} 
              style={{ display: 'none' }}
            />
          </div>

          <div>
            <h4 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-main)', fontWeight: '700' }}>{formData.full_name}</h4>
            <span className="badge badge-scheduled" style={{ marginTop: '8px', fontSize: '0.7rem' }}>{role}</span>
          </div>

          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Allowed formats: JPG, PNG. Max file size: 2MB</p>
        </div>

        {/* Right Card: Profile Form */}
        <form onSubmit={handleSave} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input 
              type="text" 
              value={username} 
              disabled 
              className="form-input"
              style={{ opacity: 0.6, cursor: 'not-allowed', backgroundColor: 'var(--surface-100)' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input 
              type="text" 
              name="full_name" 
              value={formData.full_name} 
              onChange={handleChange} 
              className="form-input"
              placeholder="Your Full Name"
              style={{ borderColor: fieldErrors.full_name ? 'var(--danger-500)' : '' }}
            />
            {fieldErrors.full_name && (
              <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>❌</span> {fieldErrors.full_name}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input 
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
              placeholder="+1 (555) 000-0000"
              style={{ borderColor: fieldErrors.phone ? 'var(--danger-500)' : '' }}
            />
            {fieldErrors.phone && (
              <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>❌</span> {fieldErrors.phone}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
            <button 
              type="submit" 
              className="btn btn-primary"
              style={{ flex: 1, padding: '12px' }}
            >
              Save Changes
            </button>
            <button 
              type="button" 
              onClick={handleCancel}
              className="btn btn-secondary"
              style={{ flex: 1, padding: '12px' }}
            >
              Cancel
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

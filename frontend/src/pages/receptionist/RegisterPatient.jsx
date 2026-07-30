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

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.post('/patients/', formData);
      setSuccess('Patient registered successfully!');
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: 'Patient registered successfully!', type: 'success' }
      }));
      setFormData({
        full_name: '',
        gender: '',
        dob: '',
        phone: '',
        email: '',
        address: '',
        blood_group: ''
      });
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to register patient.';
      setError(errMsg);
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: errMsg, type: 'error' }
      }));
    }
  };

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
              required 
              className="form-input"
              placeholder="e.g. Jane Doe"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Gender *</label>
            <select 
              name="gender" 
              value={formData.gender} 
              onChange={handleChange} 
              required 
              className="form-select"
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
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
              required 
              className="form-input"
            />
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
              required 
              className="form-input"
              placeholder="+1 (555) 000-0000"
            />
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
            />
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
          style={{ 
            padding: '14px', 
            fontSize: '1rem', 
            marginTop: '10px' 
          }}
        >
          Register Patient
        </button>
      </form>
    </div>
  );
}
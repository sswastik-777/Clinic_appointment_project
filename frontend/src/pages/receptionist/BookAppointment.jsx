import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function BookAppointment() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_date: '',
    appointment_time: ''
  });

  // Load patients and doctors when page loads
  useEffect(() => {
    const loadData = async () => {
      try {
        const patientsRes = await api.get('/patients/');
        const doctorsRes = await api.get('/doctors/');
        setPatients(patientsRes.data);
        setDoctors(doctorsRes.data);
      } catch (err) {
        setError('Failed to load patients or doctors.');
      }
    };
    loadData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.patient_id) {
      errors.patient_id = 'Please select a patient';
    }

    if (!formData.doctor_id) {
      errors.doctor_id = 'Please select a doctor';
    }

    if (!formData.appointment_date) {
      errors.appointment_date = 'Appointment date is required';
    } else {
      // Compare dates without time component
      const selectedDate = new Date(formData.appointment_date + 'T00:00:00');
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        errors.appointment_date = 'Appointment date cannot be in the past';
      }
    }

    if (!formData.appointment_time) {
      errors.appointment_time = 'Appointment time is required';
    } else {
      // Clinic hours: 09:00 AM to 06:00 PM (must match backend rule exactly)
      const [hours, minutes] = formData.appointment_time.split(':').map(Number);
      const totalMinutes = hours * 60 + minutes;
      const openMinutes = 9 * 60;    // 09:00 = 540
      const closeMinutes = 18 * 60;  // 18:00 = 1080

      if (totalMinutes < openMinutes || totalMinutes > closeMinutes) {
        errors.appointment_time = 'Appointment time must be between 09:00 AM and 06:00 PM';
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

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      // Add seconds to time if missing (backend expects HH:MM:SS)
      let timeToSend = formData.appointment_time;
      if (timeToSend && timeToSend.length === 5) {
        timeToSend = timeToSend + ':00';
      }

      await api.post('/appointments/', {
        ...formData,
        patient_id: parseInt(formData.patient_id),
        doctor_id: parseInt(formData.doctor_id),
        appointment_time: timeToSend
      });
      
      setSuccess('Appointment booked successfully!');
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: '✅ Appointment Booked Successfully', type: 'success' }
      }));
      setFormData({ patient_id: '', doctor_id: '', appointment_date: '', appointment_time: '' });
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to book appointment.';
      setError(errMsg);

      // Map specific backend conflict errors to the relevant fields
      const backendErrors = {};
      if (typeof errMsg === 'string') {
        if (errMsg.toLowerCase().includes('appointment date cannot be in the past')) {
          backendErrors.appointment_date = errMsg;
        }
        if (errMsg.toLowerCase().includes('appointment time must be between')) {
          backendErrors.appointment_time = errMsg;
        }
        if (errMsg.toLowerCase().includes('doctor already has an appointment')) {
          backendErrors.appointment_time = '❌ ' + errMsg;
        }
        if (errMsg.toLowerCase().includes('patient already has an appointment')) {
          backendErrors.appointment_time = '❌ ' + errMsg;
        }
        if (errMsg.toLowerCase().includes('doctor not found')) {
          backendErrors.doctor_id = errMsg;
        }
        if (errMsg.toLowerCase().includes('patient not found')) {
          backendErrors.patient_id = errMsg;
        }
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
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--surface-900)', margin: 0 }}>Book New Appointment</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>Configure date, time, patient and doctor assignments for booking</p>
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
        
        {/* Patient Selection */}
        <div className="form-group">
          <label className="form-label">Select Patient *</label>
          <select 
            name="patient_id" 
            value={formData.patient_id} 
            onChange={handleChange} 
            className="form-select"
            style={{ borderColor: fieldErrors.patient_id ? 'var(--danger-500)' : '' }}
          >
            <option value="">Choose a patient</option>
            {patients.map(p => (
              <option key={p.patient_id} value={p.patient_id}>
                {p.full_name} (ID: {p.patient_id})
              </option>
            ))}
          </select>
          {fieldErrors.patient_id && (
            <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>❌</span> {fieldErrors.patient_id}
            </div>
          )}
        </div>

        {/* Doctor Selection */}
        <div className="form-group">
          <label className="form-label">Select Doctor *</label>
          <select 
            name="doctor_id" 
            value={formData.doctor_id} 
            onChange={handleChange} 
            className="form-select"
            style={{ borderColor: fieldErrors.doctor_id ? 'var(--danger-500)' : '' }}
          >
            <option value="">Choose a doctor</option>
            {doctors.map(d => (
              <option key={d.doctor_id} value={d.doctor_id}>
                Dr. {d.name} ({d.specialization})
              </option>
            ))}
          </select>
          {fieldErrors.doctor_id && (
            <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>❌</span> {fieldErrors.doctor_id}
            </div>
          )}
        </div>

        {/* Appointment Date and Time Row */}
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Appointment Date *</label>
            <input 
              type="date" 
              name="appointment_date" 
              value={formData.appointment_date} 
              onChange={handleChange} 
              min={todayStr}
              className="form-input"
              style={{ borderColor: fieldErrors.appointment_date ? 'var(--danger-500)' : '' }}
            />
            {fieldErrors.appointment_date && (
              <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>❌</span> {fieldErrors.appointment_date}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Appointment Time *</label>
            <input 
              type="time" 
              name="appointment_time" 
              value={formData.appointment_time} 
              onChange={handleChange} 
              min="09:00"
              max="18:00"
              className="form-input"
              style={{ borderColor: fieldErrors.appointment_time ? 'var(--danger-500)' : '' }}
            />
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              🕐 Clinic hours: 09:00 AM – 06:00 PM
            </div>
            {fieldErrors.appointment_time && (
              <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>❌</span> {fieldErrors.appointment_time}
              </div>
            )}
          </div>
        </div>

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
              <span>Booking Appointment...</span>
            </div>
          ) : 'Book Appointment'}
        </button>
      </form>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function BookAppointment() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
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
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      // Fix: Add ":00" seconds to the time if it's missing
      let timeToSend = formData.appointment_time;
      if (timeToSend && timeToSend.length === 5) {
        timeToSend = timeToSend + ':00';
      }

      await api.post('/appointments/', {
        ...formData,
        appointment_time: timeToSend
      });
      
      setSuccess('Appointment booked successfully!');
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: 'Appointment booked successfully!', type: 'success' }
      }));
      setFormData({
        patient_id: '',
        doctor_id: '',
        appointment_date: '',
        appointment_time: ''
      });
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to book appointment.';
      setError(errMsg);
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: errMsg, type: 'error' }
      }));
    }
  };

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
            required 
            className="form-select"
          >
            <option value="">Choose a patient</option>
            {patients.map(p => (
              <option key={p.patient_id} value={p.patient_id}>
                {p.full_name} (ID: {p.patient_id})
              </option>
            ))}
          </select>
        </div>

        {/* Doctor Selection */}
        <div className="form-group">
          <label className="form-label">Select Doctor *</label>
          <select 
            name="doctor_id" 
            value={formData.doctor_id} 
            onChange={handleChange} 
            required 
            className="form-select"
          >
            <option value="">Choose a doctor</option>
            {doctors.map(d => (
              <option key={d.doctor_id} value={d.doctor_id}>
                Dr. {d.name} ({d.specialization})
              </option>
            ))}
          </select>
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
              required 
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Appointment Time *</label>
            <input 
              type="time" 
              name="appointment_time" 
              value={formData.appointment_time} 
              onChange={handleChange} 
              required 
              className="form-input"
            />
          </div>
        </div>

        <button 
          type="submit" 
          className="btn btn-primary"
          style={{ 
            padding: '14px', 
            fontSize: '1rem', 
            marginTop: '10px'
          }}
        >
          Book Appointment
        </button>
      </form>
    </div>
  );
}
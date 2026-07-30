import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function DoctorSchedule() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const role = localStorage.getItem('role');
        
        if (role !== 'Doctor') {
          setError('Access denied. Please log in as a doctor.');
          setLoading(false);
          return;
        }

        const doctorId = localStorage.getItem('doctor_id');
        if (!doctorId) {
          setError('Doctor ID not found. Please log in again.');
          setLoading(false);
          return;
        }

        console.log('Fetching appointments for doctor_id:', doctorId);
        const response = await api.get(`/appointments/?doctor_id=${doctorId}`);
        console.log('Appointments received:', response.data);
        
        setAppointments(response.data);
      } catch (err) {
        console.error('API Error:', err);
        setError(err.response?.data?.detail || 'Failed to load schedule');
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, []);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    const parts = timeStr.split(':');
    return `${parts[0]}:${parts[1]}`;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="skeleton" style={{ height: '36px', width: '180px' }}/>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
          <div className="skeleton" style={{ height: '50px', width: '100%', borderRadius: '12px' }}/>
          <div className="skeleton" style={{ height: '50px', width: '100%', borderRadius: '12px' }}/>
          <div className="skeleton" style={{ height: '50px', width: '100%', borderRadius: '12px' }}/>
        </div>
      </div>
    );
  }
  if (error) return <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444', fontWeight: '600' }}>⚠️ {error}</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--surface-900)', margin: 0 }}>My Schedule</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>Overview of all your scheduled and completed appointments</p>
      </div>

      {appointments.length === 0 ? (
        <div style={{ 
          padding: '40px', 
          textAlign: 'center', 
          borderRadius: '16px', 
          border: '1px dashed var(--glass-border)', 
          backgroundColor: 'var(--glass-bg)'
        }}>
          <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', margin: 0 }}>No appointments scheduled for you.</p>
        </div>
      ) : (
        <div className="modern-table-container">
          <table className="modern-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Patient</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.appointment_id}>
                  <td style={{ fontWeight: '500' }}>{formatDate(a.appointment_date)}</td>
                  <td style={{ fontWeight: '600', color: 'var(--primary-500)' }}>{formatTime(a.appointment_time)}</td>
                  <td style={{ fontWeight: '600', color: 'var(--surface-900)' }}>{a.patient?.full_name || `Patient ID: ${a.patient_id}`}</td>
                  <td>
                    <span className={`badge badge-${a.status.toLowerCase()}`}>
                      {a.status === 'Scheduled' && '⏳ '}
                      {a.status === 'Completed' && '✓ '}
                      {a.status === 'Cancelled' && '✕ '}
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
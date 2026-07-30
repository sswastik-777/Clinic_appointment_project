import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function AppointmentsList() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await api.get('/appointments/');
      setAppointments(response.data);
    } catch (err) {
      setError('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await api.put(`/appointments/${id}`, {
        status: 'Cancelled'
      });
      setAppointments(appointments.map(a => 
        a.appointment_id === id ? { ...a, status: 'Cancelled' } : a
      ));
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: 'Appointment cancelled successfully!', type: 'success' }
      }));
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to cancel appointment');
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: err.response?.data?.detail || 'Failed to cancel appointment', type: 'error' }
      }));
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    if (!window.confirm(`Mark this appointment as ${newStatus}?`)) return;
    try {
      await api.put(`/appointments/${id}`, {
        status: newStatus
      });
      setAppointments(appointments.map(a => 
        a.appointment_id === id ? { ...a, status: newStatus } : a
      ));
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: `Appointment marked as ${newStatus.toLowerCase()} successfully!`, type: 'success' }
      }));
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update status');
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: err.response?.data?.detail || 'Failed to update status', type: 'error' }
      }));
    }
  };

  const filteredAppointments = appointments.filter((a) => {
    if (filter === 'all') return true;
    return a.status === filter;
  });

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    const parts = timeStr.split(':');
    const hours = parts[0];
    const minutes = parts[1];
    return `${hours}:${minutes}`;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="skeleton" style={{ height: '36px', width: '180px' }}/>
          <div className="skeleton" style={{ height: '36px', width: '220px' }}/>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
          <div className="skeleton" style={{ height: '50px', width: '100%', borderRadius: '12px' }}/>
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--surface-900)', margin: 0 }}>Appointment Registry</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>Overview of all patient appointments and status updates</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <label style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-main)', whiteSpace: 'nowrap' }}>Filter by status:</label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="form-select"
            style={{ width: '180px', padding: '10px 14px' }}
          >
            <option value="all">All Statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="modern-table-container">
        <table className="modern-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAppointments.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  No appointments found for the selected filter
                </td>
              </tr>
            ) : (
              filteredAppointments.map((a) => (
                <tr key={a.appointment_id}>
                  <td style={{ fontWeight: '700', color: 'var(--primary-500)' }}>#{a.appointment_id}</td>
                  <td style={{ fontWeight: '600', color: 'var(--surface-900)' }}>{a.patient?.full_name || `Patient ID: ${a.patient_id}`}</td>
                  <td style={{ fontWeight: '500' }}>Dr. {a.doctor?.name || `Doctor ID: ${a.doctor_id}`}</td>
                  <td>{formatDate(a.appointment_date)}</td>
                  <td style={{ fontWeight: '600', color: 'var(--primary-500)' }}>{formatTime(a.appointment_time)}</td>
                  <td>
                    <span className={`badge badge-${a.status.toLowerCase()}`}>
                      {a.status === 'Scheduled' && '⏳ '}
                      {a.status === 'Completed' && '✓ '}
                      {a.status === 'Cancelled' && '✕ '}
                      {a.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    {a.status === 'Scheduled' ? (
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => handleUpdateStatus(a.appointment_id, 'Completed')}
                          className="btn btn-success"
                          style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px' }}
                        >
                          Complete
                        </button>
                        <button
                          onClick={() => handleCancel(a.appointment_id)}
                          className="btn btn-danger"
                          style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px' }}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <span style={{ color: '#94a3b8', fontSize: '0.8rem', fontStyle: 'italic' }}>
                        No actions available
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
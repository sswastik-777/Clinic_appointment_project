import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function DoctorPatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const doctorId = localStorage.getItem('doctor_id');
        if (!doctorId) {
          setError('Doctor ID not found. Please log in again.');
          setLoading(false);
          return;
        }

        // Step 1: Get only this doctor's appointments
        const appointmentsRes = await api.get(`/appointments/?doctor_id=${Number(doctorId)}`);
        const appointments = appointmentsRes.data;

        // Step 2: Extract unique patients from the 'patient' object (not 'patient_id')
        const uniquePatients = [];
        const seenNames = new Set();

        appointments.forEach((appointment) => {
          if (appointment.patient && appointment.patient.full_name) {
            const name = appointment.patient.full_name;
            if (!seenNames.has(name)) {
              seenNames.add(name);
              uniquePatients.push({
                full_name: appointment.patient.full_name,
                gender: appointment.patient.gender || 'N/A',
                phone: appointment.patient.phone || 'N/A',
                email: appointment.patient.email || 'N/A',
              });
            }
          }
        });

        setPatients(uniquePatients);
      } catch (err) {
        setError('Failed to load patients');
      } finally {
        setLoading(false);
      }
    };
    fetchPatients();
  }, []);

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
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--surface-900)', margin: 0 }}>My Patients</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>List of unique patient profiles assigned to your care</p>
      </div>

      {patients.length === 0 ? (
        <div style={{ 
          padding: '40px', 
          textAlign: 'center', 
          borderRadius: '16px', 
          border: '1px dashed var(--glass-border)', 
          backgroundColor: 'var(--glass-bg)'
        }}>
          <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', margin: 0 }}>No patients found assigned to your care.</p>
        </div>
      ) : (
        <div className="modern-table-container">
          <table className="modern-table">
            <thead>
              <tr>
                <th>Patient Name</th>
                <th>Gender</th>
                <th>Phone</th>
                <th>Email</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p, index) => (
                <tr key={index}>
                  <td style={{ fontWeight: '600', color: 'var(--surface-900)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'var(--accent-100)', color: 'var(--accent-500)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.75rem' }}>
                        {p.full_name[0].toUpperCase()}
                      </div>
                      <span>{p.full_name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="badge" style={{ 
                      backgroundColor: p.gender === 'Male' ? '#eff6ff' : p.gender === 'Female' ? '#fdf2f8' : '#f1f5f9', 
                      color: p.gender === 'Male' ? '#3b82f6' : p.gender === 'Female' ? '#db2777' : '#475569', 
                      border: p.gender === 'Male' ? '1px solid #dbeafe' : p.gender === 'Female' ? '1px solid #fce7f3' : '1px solid #e2e8f0',
                      fontSize: '0.75rem',
                      padding: '2px 8px'
                    }}>
                      {p.gender}
                    </span>
                  </td>
                  <td>{p.phone}</td>
                  <td>{p.email !== 'N/A' ? p.email : <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>None</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
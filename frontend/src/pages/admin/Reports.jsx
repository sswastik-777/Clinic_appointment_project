import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function Reports() {
  const [daily, setDaily] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const role = localStorage.getItem('role') || 'Staff';

  useEffect(() => {
    if (role === 'Receptionist') {
      setLoading(false);
      return;
    }

    const fetchReports = async () => {
      try {
        const [dailyRes, doctorsRes, patientsRes] = await Promise.all([
          api.get('/reports/daily'),
          api.get('/reports/doctors'),
          api.get('/reports/patients'),
        ]);
        setDaily(dailyRes.data);
        setDoctors(doctorsRes.data);
        setPatients(patientsRes.data);
      } catch (err) {
        setError('Failed to load reports');
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, [role]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="skeleton" style={{ height: '40px', width: '200px' }}/>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '20px', 
          marginTop: '10px' 
        }}>
          <div className="skeleton" style={{ height: '90px' }}/>
          <div className="skeleton" style={{ height: '90px' }}/>
          <div className="skeleton" style={{ height: '90px' }}/>
          <div className="skeleton" style={{ height: '90px' }}/>
        </div>
      </div>
    );
  }

  if (role === 'Receptionist') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }} className="fade-in">
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--surface-900)', margin: 0 }}>Clinic Intelligence</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>General workload tracking and performance analytics</p>
        </div>

        <div className="alert alert-info" style={{ padding: '30px', flexDirection: 'column', alignItems: 'flex-start', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.25rem', fontWeight: '700' }}>
            <span>🔒</span> Administrative Access Required
          </div>
          <p style={{ margin: 0, fontWeight: '500', color: 'var(--text-main)', fontSize: '0.95rem' }}>
            Full clinic intelligence reports, doctor performance metrics, and top patient lists are strictly restricted to administrators under the Clinic Role-Based Access Control (RBAC) policy.
          </p>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Please contact your clinic manager if you require access to these analytics.
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <span>⚠️</span>
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }} className="fade-in">
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--surface-900)', margin: 0 }}>Clinic Intelligence & Reports</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>Overview of today's workload and top performing doctors and patient visits</p>
      </div>

      {/* Daily Report */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--surface-900)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>📈</span> Today's Performance Summary
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
        }}>
          <div className="glass-card" style={{ borderLeft: '4px solid var(--primary-500)' }}>
            <h4 style={{ margin: '0', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em' }}>Total Appointments</h4>
            <h3 style={{ margin: '6px 0 0', color: 'var(--surface-900)', fontSize: '1.75rem', fontWeight: '800' }}>{daily?.total_appointments}</h3>
          </div>
          <div className="glass-card" style={{ borderLeft: '4px solid var(--warning-500)' }}>
            <h4 style={{ margin: '0', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em' }}>Scheduled</h4>
            <h3 style={{ margin: '6px 0 0', color: 'var(--warning-600)', fontSize: '1.75rem', fontWeight: '800' }}>{daily?.scheduled}</h3>
          </div>
          <div className="glass-card" style={{ borderLeft: '4px solid var(--success-500)' }}>
            <h4 style={{ margin: '0', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em' }}>Completed</h4>
            <h3 style={{ margin: '6px 0 0', color: 'var(--success-600)', fontSize: '1.75rem', fontWeight: '800' }}>{daily?.completed}</h3>
          </div>
          <div className="glass-card" style={{ borderLeft: '4px solid var(--danger-500)' }}>
            <h4 style={{ margin: '0', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em' }}>Cancelled</h4>
            <h3 style={{ margin: '6px 0 0', color: 'var(--danger-600)', fontSize: '1.75rem', fontWeight: '800' }}>{daily?.cancelled}</h3>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '30px', marginTop: '10px' }}>
        {/* Doctor Report */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--surface-900)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>🩺</span> Doctor Performance
          </h3>
          <div className="modern-table-container">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Doctor Name</th>
                  <th style={{ textAlign: 'right' }}>Total Appointments</th>
                </tr>
              </thead>
              <tbody>
                {doctors.length === 0 ? (
                  <tr>
                    <td colSpan="2" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      No doctor appointments found
                    </td>
                  </tr>
                ) : (
                  doctors.map((d, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: '600', color: 'var(--surface-900)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: 'var(--primary-100)', color: 'var(--primary-500)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.7rem' }}>
                            DR
                          </div>
                          <span>Dr. {d.doctor_name}</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: '700', color: 'var(--primary-500)' }}>{d.total_appointments} appts</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Patient Report */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--surface-900)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>👤</span> Top Patients by Visits
          </h3>
          <div className="modern-table-container">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th style={{ textAlign: 'right' }}>Total Visits</th>
                </tr>
              </thead>
              <tbody>
                {patients.length === 0 ? (
                  <tr>
                    <td colSpan="2" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      No patient visits recorded
                    </td>
                  </tr>
                ) : (
                  patients.map((p, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: '600', color: 'var(--surface-900)' }}>{p.patient_name}</td>
                      <td style={{ textAlign: 'right', fontWeight: '700', color: 'var(--accent-500)' }}>{p.total_visits} visits</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
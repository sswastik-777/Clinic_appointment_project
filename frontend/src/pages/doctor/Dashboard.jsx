import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle, Clock, User } from 'lucide-react';
import api from '../../api/axios';

export default function DoctorDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const doctorId = localStorage.getItem('doctor_id');
        if (!doctorId) {
          setError('Doctor ID not found. Please log in again.');
          setLoading(false);
          return;
        }

        const todayStr = new Date().toLocaleDateString('en-CA');
        console.log('Fetching live stats for doctor ID:', doctorId, 'date:', todayStr);
        
        // Fetch all appointments for today
        const response = await api.get(`/appointments/?doctor_id=${doctorId}&appointment_date=${todayStr}&limit=100`);
        const appointments = response.data || [];

        // Compute counts
        const my_appointments_today = appointments.length;
        const completed_today = appointments.filter(a => a.status === 'Completed').length;
        const upcoming_patients = appointments.filter(a => a.status === 'Scheduled').length;

        // Unique patient names list
        const patientSet = new Set();
        appointments.forEach(a => {
          if (a.patient && a.patient.full_name) {
            patientSet.add(a.patient.full_name);
          }
        });

        setStats({
          my_appointments_today,
          completed_today,
          upcoming_patients,
          patient_list: Array.from(patientSet)
        });
      } catch (err) {
        console.error('Failed to load doctor stats:', err);
        setError('Failed to load dashboard stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="skeleton" style={{ height: '40px', width: '200px' }}/>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
          gap: '20px', 
          marginTop: '10px' 
        }}>
          <div className="skeleton" style={{ height: '110px' }}/>
          <div className="skeleton" style={{ height: '110px' }}/>
          <div className="skeleton" style={{ height: '110px' }}/>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px', borderRadius: '12px', backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444', fontWeight: '600' }}>
        ⚠️ {error}
      </div>
    );
  }

  if (!stats) return <div style={{ color: '#64748b', fontStyle: 'italic' }}>No schedule data available.</div>;

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }} className="fade-in">
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--surface-900)', margin: 0, letterSpacing: '-0.025em' }}>Today's Overview</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>Overview of appointments and registered patients for today</p>
      </div>

      <div className="dashboard-grid">
        {/* Appointments Today */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ margin: '0', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Appointments Today</p>
            <h3 style={{ margin: '8px 0 0', color: 'var(--surface-900)', fontSize: '2.25rem', fontWeight: '800' }}>{stats.my_appointments_today}</h3>
          </div>
          <div style={{
            padding: '12px',
            borderRadius: '12px',
            backgroundColor: 'rgba(139, 92, 246, 0.12)',
            color: 'var(--primary-500)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Calendar size={24} />
          </div>
        </div>

        {/* Completed Today */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ margin: '0', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Completed Today</p>
            <h3 style={{ margin: '8px 0 0', color: 'var(--success-500)', fontSize: '2.25rem', fontWeight: '800' }}>{stats.completed_today}</h3>
          </div>
          <div style={{
            padding: '12px',
            borderRadius: '12px',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            color: 'var(--success-500)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <CheckCircle size={24} />
          </div>
        </div>

        {/* Upcoming Patients */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ margin: '0', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Upcoming Patients</p>
            <h3 style={{ margin: '8px 0 0', color: 'var(--warning-500)', fontSize: '2.25rem', fontWeight: '800' }}>{stats.upcoming_patients}</h3>
          </div>
          <div style={{
            padding: '12px',
            borderRadius: '12px',
            backgroundColor: 'rgba(245, 158, 11, 0.12)',
            color: 'var(--warning-500)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Clock size={24} />
          </div>
        </div>
      </div>
      <div style={{ marginTop: '24px' }} className="glass-card">
        <h4 style={{ color: 'var(--surface-900)', fontWeight: '700', fontSize: '1rem', margin: 0 }}>⚡ Quick Access</h4>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px', marginBottom: '16px' }}>Direct links to manage your schedule and inspect assigned patient records</p>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Link to="/doctor-dashboard/schedule" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem', textDecoration: 'none' }}>
            📅 View My Schedule
          </Link>
          <Link to="/doctor-dashboard/patients" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem', textDecoration: 'none' }}>
            🔍 Search Patient Registry
          </Link>
        </div>
      </div>

      <div style={{ marginTop: '28px' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--surface-900)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <User size={20} style={{ color: 'var(--primary-500)' }} /> Patients Scheduled Today
        </h3>
        
        {stats.patient_list && stats.patient_list.length > 0 ? (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
            gap: '16px' 
          }}>
            {stats.patient_list.map((patient, index) => (
              <div 
                key={index} 
                className="glass-card" 
                style={{ 
                  padding: '16px 20px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '14px',
                  background: 'rgba(255, 255, 255, 0.02)'
                }}
              >
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-100)',
                  color: 'var(--primary-500)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: '0.95rem'
                }}>
                  {getInitials(patient)}
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--surface-900)', fontWeight: '600' }}>{patient}</h4>
                  <span className="badge badge-scheduled" style={{ fontSize: '0.65rem', padding: '2px 8px', marginTop: '6px', display: 'inline-block' }}>Scheduled Today</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ 
            padding: '40px', 
            textAlign: 'center', 
            borderRadius: '16px', 
            border: '1px dashed var(--glass-border)', 
            backgroundColor: 'rgba(255, 255, 255, 0.02)'
          }}>
            <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', margin: 0 }}>No patients scheduled for today.</p>
          </div>
        )}
      </div>
    </div>
  );
}
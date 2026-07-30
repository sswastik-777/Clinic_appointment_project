import { useState, useEffect } from 'react';
import { Stethoscope, Heart, Calendar, Clock, CheckCircle, XCircle } from 'lucide-react';
import api from '../../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/admin/dashboard');
        setStats(response.data);
      } catch (err) {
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

  if (!stats) return <div style={{ color: '#64748b', fontStyle: 'italic' }}>No overview statistics available.</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }} className="fade-in">
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--surface-900)', margin: 0, letterSpacing: '-0.025em' }}>Clinic Overview</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>Real-time statistics and desk analytics overview</p>
      </div>

      <div className="dashboard-grid">
        {/* Total Doctors */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ margin: '0', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Doctors</p>
            <h3 style={{ margin: '8px 0 0', color: 'var(--surface-900)', fontSize: '2rem', fontWeight: '800' }}>{stats.total_doctors}</h3>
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
            <Stethoscope size={24} />
          </div>
        </div>

        {/* Total Patients */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ margin: '0', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Patients</p>
            <h3 style={{ margin: '8px 0 0', color: 'var(--surface-900)', fontSize: '2rem', fontWeight: '800' }}>{stats.total_patients}</h3>
          </div>
          <div style={{
            padding: '12px',
            borderRadius: '12px',
            backgroundColor: 'rgba(20, 184, 166, 0.12)',
            color: 'var(--accent-500)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Heart size={24} />
          </div>
        </div>

        {/* Total Appointments */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ margin: '0', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Appointments</p>
            <h3 style={{ margin: '8px 0 0', color: 'var(--surface-900)', fontSize: '2rem', fontWeight: '800' }}>{stats.total_appointments}</h3>
          </div>
          <div style={{
            padding: '12px',
            borderRadius: '12px',
            backgroundColor: 'rgba(59, 130, 246, 0.12)',
            color: '#3b82f6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Calendar size={24} />
          </div>
        </div>

        {/* Today's Appointments */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ margin: '0', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Today's Appts</p>
            <h3 style={{ margin: '8px 0 0', color: 'var(--surface-900)', fontSize: '2rem', fontWeight: '800' }}>{stats.today_appointments}</h3>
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

      <div style={{ marginTop: '20px' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--surface-900)', marginBottom: '16px' }}>Status Breakdown</h3>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '20px' 
        }}>
          {/* Scheduled */}
          <div className="glass-card" style={{ 
            borderLeft: '4px solid var(--warning-500)',
            background: 'linear-gradient(to right, rgba(245, 158, 11, 0.03), transparent)' 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h4 style={{ margin: '0', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: '700' }}>Scheduled</h4>
              <Clock size={16} style={{ color: 'var(--warning-500)' }} />
            </div>
            <h3 style={{ margin: '8px 0 0', color: 'var(--warning-500)', fontSize: '1.75rem', fontWeight: '800' }}>{stats.scheduled}</h3>
          </div>

          {/* Completed */}
          <div className="glass-card" style={{ 
            borderLeft: '4px solid var(--success-500)',
            background: 'linear-gradient(to right, rgba(16, 185, 129, 0.03), transparent)' 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h4 style={{ margin: '0', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: '700' }}>Completed</h4>
              <CheckCircle size={16} style={{ color: 'var(--success-500)' }} />
            </div>
            <h3 style={{ margin: '8px 0 0', color: 'var(--success-500)', fontSize: '1.75rem', fontWeight: '800' }}>{stats.completed}</h3>
          </div>

          {/* Cancelled */}
          <div className="glass-card" style={{ 
            borderLeft: '4px solid var(--danger-500)',
            background: 'linear-gradient(to right, rgba(239, 68, 68, 0.03), transparent)' 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h4 style={{ margin: '0', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: '700' }}>Cancelled</h4>
              <XCircle size={16} style={{ color: 'var(--danger-500)' }} />
            </div>
            <h3 style={{ margin: '8px 0 0', color: 'var(--danger-500)', fontSize: '1.75rem', fontWeight: '800' }}>{stats.cancelled}</h3>
          </div>
        </div>
      </div>
    </div>
  );
}
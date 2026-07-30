import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function DoctorPatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Patient details modal state
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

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

        // Step 2: Extract unique patients using patient_id (now available in response)
        const uniquePatients = [];
        const seenIds = new Set();

        appointments.forEach((appointment) => {
          const pid = appointment.patient_id;
          if (pid && !seenIds.has(pid)) {
            seenIds.add(pid);
            uniquePatients.push({
              patient_id: pid,
              full_name: appointment.patient?.full_name || 'Unknown',
              gender: appointment.patient?.gender || 'N/A',
              phone: appointment.patient?.phone || 'N/A',
              email: appointment.patient?.email || null,
            });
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

  const calculateAge = (dobString) => {
    if (!dobString) return '—';
    const dob = new Date(dobString);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    return age >= 0 ? `${age} years` : '—';
  };

  const formatDate = (dobString) => {
    if (!dobString) return '—';
    return new Date(dobString).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  };

  const handleViewDetails = async (patientId) => {
    setDetailsLoading(true);
    setShowDetailsModal(true);
    setSelectedPatient(null);
    try {
      const res = await api.get(`/patients/${patientId}`);
      setSelectedPatient(res.data);
    } catch (err) {
      setSelectedPatient({ _error: 'Failed to load patient details.' });
    } finally {
      setDetailsLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="skeleton" style={{ height: '36px', width: '180px' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
          <div className="skeleton" style={{ height: '50px', width: '100%', borderRadius: '12px' }} />
          <div className="skeleton" style={{ height: '50px', width: '100%', borderRadius: '12px' }} />
          <div className="skeleton" style={{ height: '50px', width: '100%', borderRadius: '12px' }} />
        </div>
      </div>
    );
  }
  if (error) return (
    <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444', fontWeight: '600' }}>
      ⚠️ {error}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--surface-900)', margin: 0 }}>My Patients</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>
          Unique patient profiles from your appointment history — click "View Details" for full information
        </p>
      </div>

      {patients.length === 0 ? (
        <div style={{
          padding: '40px', textAlign: 'center', borderRadius: '16px',
          border: '1px dashed var(--glass-border)', backgroundColor: 'var(--glass-bg)'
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
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p.patient_id}>
                  <td style={{ fontWeight: '600', color: 'var(--surface-900)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '28px', height: '28px', borderRadius: '50%',
                        backgroundColor: 'var(--accent-100)', color: 'var(--accent-500)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 'bold', fontSize: '0.75rem'
                      }}>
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
                      fontSize: '0.75rem', padding: '2px 8px'
                    }}>
                      {p.gender}
                    </span>
                  </td>
                  <td>{p.phone}</td>
                  <td>{p.email ? p.email : <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>None</span>}</td>
                  <td>
                    <button
                      onClick={() => handleViewDetails(p.patient_id)}
                      className="btn btn-primary"
                      style={{ padding: '6px 14px', fontSize: '0.8rem', borderRadius: '8px' }}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Patient Details Modal */}
      {showDetailsModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div className="glass-panel" style={{
            padding: '30px', width: '90%', maxWidth: '520px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            maxHeight: '90vh', overflowY: 'auto'
          }}>
            {detailsLoading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="skeleton" style={{ height: '28px', width: '60%' }} />
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="skeleton" style={{ height: '42px', width: '100%', borderRadius: '8px' }} />
                ))}
              </div>
            ) : selectedPatient?._error ? (
              <div>
                <p style={{ color: 'var(--danger-500)', fontWeight: '600' }}>⚠️ {selectedPatient._error}</p>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="btn btn-secondary"
                  style={{ marginTop: '16px', padding: '10px 20px' }}
                >
                  Close
                </button>
              </div>
            ) : selectedPatient ? (
              <>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                  <div style={{
                    width: '56px', height: '56px', borderRadius: '50%',
                    background: 'linear-gradient(135deg, #a78bfa, #8b5cf6)',
                    color: 'white', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontWeight: 'bold', fontSize: '1.4rem', flexShrink: 0
                  }}>
                    {selectedPatient.full_name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--surface-900)', margin: 0 }}>
                      {selectedPatient.full_name}
                    </h3>
                    <span style={{
                      fontSize: '0.75rem', fontWeight: '600',
                      backgroundColor: 'var(--primary-50)', color: 'var(--primary-700)',
                      border: '1px solid var(--primary-200)', borderRadius: '6px',
                      padding: '2px 8px', marginTop: '4px', display: 'inline-block'
                    }}>
                      Patient ID #{selectedPatient.patient_id}
                    </span>
                  </div>
                </div>

                {/* Details Grid */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

                  {[
                    { label: '👤 Gender', value: selectedPatient.gender || '—' },
                    {
                      label: '🎂 Date of Birth',
                      value: formatDate(selectedPatient.dob)
                    },
                    {
                      label: '⏳ Age',
                      value: calculateAge(selectedPatient.dob)
                    },
                    { label: '📞 Phone', value: selectedPatient.phone || '—' },
                    { label: '✉️ Email', value: selectedPatient.email || 'Not provided' },
                    { label: '🏠 Address', value: selectedPatient.address || 'Not provided' },
                    { label: '🩸 Blood Group', value: selectedPatient.blood_group || 'Not recorded' },
                  ].map(({ label, value }) => (
                    <div key={label} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                      padding: '10px 14px', borderRadius: '10px',
                      backgroundColor: 'var(--surface-100)', border: '1px solid var(--glass-border)',
                      gap: '12px'
                    }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600', whiteSpace: 'nowrap' }}>
                        {label}
                      </span>
                      <span style={{ fontSize: '0.9rem', color: 'var(--surface-900)', fontWeight: '500', textAlign: 'right' }}>
                        {value}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => { setShowDetailsModal(false); setSelectedPatient(null); }}
                  className="btn btn-secondary"
                  style={{ width: '100%', marginTop: '20px', padding: '12px' }}
                >
                  Close
                </button>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
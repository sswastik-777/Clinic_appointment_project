import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function PatientsList() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [editingPatient, setEditingPatient] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [modalErrors, setModalErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const userRole = localStorage.getItem('role') || 'Staff';
  const isReceptionist = userRole === 'Receptionist';

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await api.get('/patients/');
      setPatients(response.data);
    } catch (err) {
      setError('Failed to load patients');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this patient?')) return;
    try {
      await api.delete(`/patients/${id}`);
      setPatients(patients.filter(p => p.patient_id !== id));
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: 'Patient deleted successfully!', type: 'success' }
      }));
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to delete patient';
      setError(errMsg);
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: errMsg, type: 'error' }
      }));
    }
  };

  const handleEdit = (patient) => {
    setEditingPatient({ ...patient });
    setModalErrors({});
    setModalError('');
    setShowEditModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setModalErrors({});
    setModalError('');

    const errors = {};
    const trimmedName = editingPatient.full_name?.trim();
    if (!trimmedName) {
      errors.full_name = 'Full Name is required';
    } else if (/\s\s+/.test(editingPatient.full_name)) {
      errors.full_name = 'Full Name cannot contain multiple consecutive spaces';
    } else if (!/^[a-zA-Z\s.\-']+$/.test(trimmedName)) {
      errors.full_name = 'Full Name contains invalid characters';
    }

    if (!editingPatient.gender) {
      errors.gender = 'Gender is required';
    }

    if (!editingPatient.dob) {
      errors.dob = 'Date of Birth is required';
    } else {
      const dobDate = new Date(editingPatient.dob);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (dobDate > today) {
        errors.dob = 'Date of Birth cannot be in the future';
      }
    }

    const rawPhone = editingPatient.phone || '';
    if (!rawPhone) {
      errors.phone = 'Phone number is required';
    } else if (!/^\d+$/.test(rawPhone)) {
      errors.phone = 'Phone number must contain digits only';
    } else if (rawPhone.length < 10 || rawPhone.length > 15) {
      errors.phone = 'Phone number must be between 10 and 15 digits';
    }

    const trimmedEmail = editingPatient.email?.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Invalid email format';
    }

    if (Object.keys(errors).length > 0) {
      setModalErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      await api.put(`/patients/${editingPatient.patient_id}`, {
        full_name: trimmedName,
        gender: editingPatient.gender,
        dob: editingPatient.dob,
        phone: rawPhone,
        email: trimmedEmail || null,
        address: editingPatient.address || null,
        blood_group: editingPatient.blood_group || null
      });
      fetchPatients();
      setShowEditModal(false);
      setEditingPatient(null);
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: 'Patient profile updated successfully!', type: 'success' }
      }));
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to update patient';
      setModalError(errMsg);
      const backendErrors = {};
      if (typeof errMsg === 'string') {
        if (errMsg.toLowerCase().includes('phone')) backendErrors.phone = errMsg;
        if (errMsg.toLowerCase().includes('email')) backendErrors.email = errMsg;
      }
      if (Object.keys(backendErrors).length) setModalErrors(backendErrors);
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: errMsg, type: 'error' }
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredPatients = patients.filter(p =>
    p.full_name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="skeleton" style={{ height: '36px', width: '180px' }}/>
          <div className="skeleton" style={{ height: '36px', width: '280px' }}/>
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
  if (error) return <div className="alert alert-error"><span>⚠️</span><span>{error}</span></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--surface-900)', margin: 0 }}>Patients Registry</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>
            {isReceptionist ? 'View and search clinic patient profiles' : 'Manage and edit clinic patient profiles'}
          </p>
        </div>
        <div style={{ position: 'relative' }}>
          <input
            type="text"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ width: '280px', paddingLeft: '40px' }}
          />
          <svg style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </div>
      </div>

      <div className="modern-table-container">
        <table className="modern-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Gender</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Blood Group</th>
              {!isReceptionist && <th style={{ textAlign: 'right' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filteredPatients.length === 0 ? (
              <tr>
                <td colSpan={isReceptionist ? "6" : "7"} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  No patients found matching the search criteria
                </td>
              </tr>
            ) : (
              filteredPatients.map((p) => (
                <tr key={p.patient_id}>
                  <td style={{ fontWeight: '700', color: 'var(--primary-500)' }}>#{p.patient_id}</td>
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
                      backgroundColor: p.gender === 'Male' ? 'rgba(59, 130, 246, 0.1)' : p.gender === 'Female' ? 'rgba(236, 72, 153, 0.1)' : 'var(--surface-200)', 
                      color: p.gender === 'Male' ? '#3b82f6' : p.gender === 'Female' ? '#db2777' : 'var(--text-main)', 
                      border: '1px solid var(--glass-border)',
                      fontSize: '0.75rem',
                      padding: '2px 8px'
                    }}>
                      {p.gender}
                    </span>
                  </td>
                  <td>{p.phone}</td>
                  <td>{p.email || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>None</span>}</td>
                  <td>
                    {p.blood_group ? (
                      <span className="badge badge-cancelled" style={{ backgroundColor: 'var(--danger-50)', color: 'var(--danger-500)', border: '1px solid var(--glass-border)', padding: '2px 8px', fontSize: '0.7rem' }}>
                        🩸 {p.blood_group}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>—</span>
                    )}
                  </td>
                  {!isReceptionist && (
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => handleEdit(p)}
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px' }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(p.patient_id)}
                          className="btn btn-danger"
                          style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px' }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {showEditModal && editingPatient && (
        <div style={{
          position: 'fixed', top: '0', left: '0', width: '100%', height: '100%',
          backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div className="glass-panel" style={{ padding: '30px', width: '90%', maxWidth: '480px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', color: 'var(--surface-900)', fontWeight: '800' }}>Edit Patient Profile</h3>

            {modalError && (
              <div style={{
                backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)',
                color: 'var(--danger-500)', padding: '10px 14px', borderRadius: '10px',
                fontSize: '0.85rem', fontWeight: '600', marginBottom: '16px',
                display: 'flex', alignItems: 'center', gap: '8px'
              }}>
                <span>⚠️</span><span>{modalError}</span>
              </div>
            )}
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  placeholder="Patient full name"
                  value={editingPatient.full_name}
                  onChange={(e) => {
                    setEditingPatient({ ...editingPatient, full_name: e.target.value });
                    if (modalErrors.full_name) setModalErrors(p => ({ ...p, full_name: '' }));
                  }}
                  className="form-input"
                  style={{ borderColor: modalErrors.full_name ? 'var(--danger-500)' : '' }}
                />
                {modalErrors.full_name && (
                  <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>❌</span> {modalErrors.full_name}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Gender *</label>
                <select
                  value={editingPatient.gender}
                  onChange={(e) => {
                    setEditingPatient({ ...editingPatient, gender: e.target.value });
                    if (modalErrors.gender) setModalErrors(p => ({ ...p, gender: '' }));
                  }}
                  className="form-select"
                  style={{ borderColor: modalErrors.gender ? 'var(--danger-500)' : '' }}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {modalErrors.gender && (
                  <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>❌</span> {modalErrors.gender}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Date of Birth *</label>
                <input
                  type="date"
                  value={editingPatient.dob || ''}
                  max={new Date().toISOString().split('T')[0]}
                  onChange={(e) => {
                    setEditingPatient({ ...editingPatient, dob: e.target.value });
                    if (modalErrors.dob) setModalErrors(p => ({ ...p, dob: '' }));
                  }}
                  className="form-input"
                  style={{ borderColor: modalErrors.dob ? 'var(--danger-500)' : '' }}
                />
                {modalErrors.dob && (
                  <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>❌</span> {modalErrors.dob}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Phone *</label>
                <input
                  type="text"
                  placeholder="e.g. 5551234567"
                  value={editingPatient.phone}
                  onChange={(e) => {
                    setEditingPatient({ ...editingPatient, phone: e.target.value });
                    if (modalErrors.phone) setModalErrors(p => ({ ...p, phone: '' }));
                  }}
                  className="form-input"
                  style={{ borderColor: modalErrors.phone ? 'var(--danger-500)' : '' }}
                />
                {modalErrors.phone && (
                  <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>❌</span> {modalErrors.phone}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  placeholder="patient@example.com"
                  value={editingPatient.email || ''}
                  onChange={(e) => {
                    setEditingPatient({ ...editingPatient, email: e.target.value });
                    if (modalErrors.email) setModalErrors(p => ({ ...p, email: '' }));
                  }}
                  className="form-input"
                  style={{ borderColor: modalErrors.email ? 'var(--danger-500)' : '' }}
                />
                {modalErrors.email && (
                  <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>❌</span> {modalErrors.email}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Address</label>
                <textarea
                  placeholder="Address"
                  value={editingPatient.address || ''}
                  onChange={(e) => setEditingPatient({ ...editingPatient, address: e.target.value })}
                  className="form-textarea"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Blood Group</label>
                <select
                  value={editingPatient.blood_group || ''}
                  onChange={(e) => setEditingPatient({ ...editingPatient, blood_group: e.target.value })}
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

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                <button
                  onClick={handleUpdate}
                  className="btn btn-success"
                  disabled={isSubmitting}
                  style={{ flex: '1', padding: '12px', opacity: isSubmitting ? 0.8 : 1, cursor: isSubmitting ? 'not-allowed' : 'pointer' }}
                >
                  {isSubmitting ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                      <span className="pulse" style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'white' }}/>
                      <span>Saving...</span>
                    </div>
                  ) : 'Save Changes'}
                </button>
                <button
                  onClick={() => { setShowEditModal(false); setModalErrors({}); setModalError(''); }}
                  className="btn btn-secondary"
                  style={{ flex: '1', padding: '12px' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function DoctorsList() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [modalErrors, setModalErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const userRole = localStorage.getItem('role') || 'Staff';
  const isReceptionist = userRole === 'Receptionist';

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await api.get('/doctors/');
      setDoctors(response.data);
    } catch (err) {
      setError('Failed to load doctors');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this doctor?')) return;
    try {
      await api.delete(`/doctors/${id}`);
      setDoctors(doctors.filter(d => d.doctor_id !== id));
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: 'Doctor deleted successfully!', type: 'success' }
      }));
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to delete doctor';
      setError(errMsg);
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: errMsg, type: 'error' }
      }));
    }
  };

  const handleEdit = (doctor) => {
    setEditingDoctor({ ...doctor });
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
    const trimmedName = editingDoctor.name?.trim();
    if (!trimmedName) {
      errors.name = 'Full Name is required';
    } else if (/\s\s+/.test(editingDoctor.name)) {
      errors.name = 'Full Name cannot contain multiple consecutive spaces';
    } else if (!/^[a-zA-Z\s.\-']+$/.test(trimmedName)) {
      errors.name = 'Full Name contains invalid characters (letters, spaces, hyphens, periods, and apostrophes only)';
    }

    if (!editingDoctor.specialization?.trim()) {
      errors.specialization = 'Specialization is required';
    }

    if (!editingDoctor.department?.trim()) {
      errors.department = 'Department is required';
    }

    if (editingDoctor.experience === '' || editingDoctor.experience === null || editingDoctor.experience === undefined || editingDoctor.experience < 0 || isNaN(editingDoctor.experience)) {
      errors.experience = 'Experience must be a positive integer';
    }

    if (Object.keys(errors).length > 0) {
      setModalErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      await api.put(`/doctors/${editingDoctor.doctor_id}`, {
        name: trimmedName,
        specialization: editingDoctor.specialization.trim(),
        department: editingDoctor.department.trim(),
        experience: parseInt(editingDoctor.experience, 10) || 0
      });
      fetchDoctors();
      setShowEditModal(false);
      setEditingDoctor(null);
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: 'Doctor profile updated successfully!', type: 'success' }
      }));
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to update doctor';
      setModalError(errMsg);
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: errMsg, type: 'error' }
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredDoctors = doctors.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase())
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
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--surface-900)', margin: 0 }}>Doctor Registry</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>
            {isReceptionist ? 'View and search clinic doctor accounts' : 'Manage and edit clinic doctor accounts'}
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
              <th>Specialization</th>
              <th>Department</th>
              <th>Experience</th>
              {!isReceptionist && <th style={{ textAlign: 'right' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filteredDoctors.length === 0 ? (
              <tr>
                <td colSpan={isReceptionist ? "5" : "6"} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  No doctors found matching the search criteria
                </td>
              </tr>
            ) : (
              filteredDoctors.map((d) => (
                <tr key={d.doctor_id}>
                  <td style={{ fontWeight: '700', color: 'var(--primary-500)' }}>#{d.doctor_id}</td>
                  <td style={{ fontWeight: '600', color: 'var(--surface-900)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'var(--primary-100)', color: 'var(--primary-500)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.75rem' }}>
                        DR
                      </div>
                      <span>Dr. {d.name}</span>
                    </div>
                  </td>
                  <td>{d.specialization}</td>
                  <td>
                    <span className="badge badge-scheduled" style={{ backgroundColor: 'var(--accent-50)', color: 'var(--accent-500)', border: '1px solid var(--glass-border)' }}>
                      {d.department}
                    </span>
                  </td>
                  <td style={{ fontWeight: '500' }}>{d.experience} years</td>
                  {!isReceptionist && (
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => handleEdit(d)}
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px' }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(d.doctor_id)}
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
      {showEditModal && editingDoctor && (
        <div style={{
          position: 'fixed', top: '0', left: '0', width: '100%', height: '100%',
          backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div className="glass-panel" style={{ padding: '30px', width: '90%', maxWidth: '440px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', color: 'var(--surface-900)', fontWeight: '800' }}>Edit Doctor Profile</h3>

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
                  placeholder="Full Name"
                  value={editingDoctor.name}
                  onChange={(e) => {
                    setEditingDoctor({ ...editingDoctor, name: e.target.value });
                    if (modalErrors.name) setModalErrors(p => ({ ...p, name: '' }));
                  }}
                  className="form-input"
                  style={{ borderColor: modalErrors.name ? 'var(--danger-500)' : '' }}
                />
                {modalErrors.name && (
                  <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>❌</span> {modalErrors.name}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Specialization *</label>
                <input
                  type="text"
                  placeholder="e.g. Cardiology"
                  value={editingDoctor.specialization}
                  onChange={(e) => {
                    setEditingDoctor({ ...editingDoctor, specialization: e.target.value });
                    if (modalErrors.specialization) setModalErrors(p => ({ ...p, specialization: '' }));
                  }}
                  className="form-input"
                  style={{ borderColor: modalErrors.specialization ? 'var(--danger-500)' : '' }}
                />
                {modalErrors.specialization && (
                  <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>❌</span> {modalErrors.specialization}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Department *</label>
                <input
                  type="text"
                  placeholder="e.g. Cardiology Clinic"
                  value={editingDoctor.department}
                  onChange={(e) => {
                    setEditingDoctor({ ...editingDoctor, department: e.target.value });
                    if (modalErrors.department) setModalErrors(p => ({ ...p, department: '' }));
                  }}
                  className="form-input"
                  style={{ borderColor: modalErrors.department ? 'var(--danger-500)' : '' }}
                />
                {modalErrors.department && (
                  <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>❌</span> {modalErrors.department}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Experience (Years) *</label>
                <input
                  type="number"
                  placeholder="e.g. 5"
                  min="0"
                  value={editingDoctor.experience}
                  onChange={(e) => {
                    setEditingDoctor({ ...editingDoctor, experience: e.target.value === '' ? '' : parseInt(e.target.value) });
                    if (modalErrors.experience) setModalErrors(p => ({ ...p, experience: '' }));
                  }}
                  className="form-input"
                  style={{ borderColor: modalErrors.experience ? 'var(--danger-500)' : '' }}
                />
                {modalErrors.experience && (
                  <div style={{ color: 'var(--danger-500)', fontSize: '0.8rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>❌</span> {modalErrors.experience}
                  </div>
                )}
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
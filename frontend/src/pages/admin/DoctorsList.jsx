import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function DoctorsList() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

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
    setShowEditModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/doctors/${editingDoctor.doctor_id}`, {
        name: editingDoctor.name,
        specialization: editingDoctor.specialization,
        department: editingDoctor.department,
        experience: editingDoctor.experience
      });
      fetchDoctors();
      setShowEditModal(false);
      setEditingDoctor(null);
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: 'Doctor profile updated successfully!', type: 'success' }
      }));
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to update doctor';
      setError(errMsg);
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: errMsg, type: 'error' }
      }));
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
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={editingDoctor.name}
                  onChange={(e) => setEditingDoctor({ ...editingDoctor, name: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Specialization</label>
                <input
                  type="text"
                  placeholder="Specialization"
                  value={editingDoctor.specialization}
                  onChange={(e) => setEditingDoctor({ ...editingDoctor, specialization: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Department</label>
                <input
                  type="text"
                  placeholder="Department"
                  value={editingDoctor.department}
                  onChange={(e) => setEditingDoctor({ ...editingDoctor, department: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Experience (Years)</label>
                <input
                  type="number"
                  placeholder="Experience (years)"
                  value={editingDoctor.experience}
                  onChange={(e) => setEditingDoctor({ ...editingDoctor, experience: parseInt(e.target.value) })}
                  className="form-input"
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                <button
                  onClick={handleUpdate}
                  className="btn btn-success"
                  style={{ flex: '1', padding: '12px' }}
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setShowEditModal(false)}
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
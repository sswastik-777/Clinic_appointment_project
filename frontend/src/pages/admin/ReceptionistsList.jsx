import { useState, useEffect } from 'react';
import api from '../../api/axios';

const ITEMS_PER_PAGE = 10;

export default function ReceptionistsList() {
  const [receptionists, setReceptionists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Edit modal state
  const [editingUser, setEditingUser] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [modalErrors, setModalErrors] = useState({});
  const [modalError, setModalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchReceptionists();
  }, []);

  const fetchReceptionists = async () => {
    setLoading(true);
    try {
      const response = await api.get('/users/?role=Receptionist');
      setReceptionists(response.data);
    } catch (err) {
      setError('Failed to load receptionists.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (userId, username) => {
    if (!window.confirm(`Are you sure you want to delete receptionist "${username}"?`)) return;
    try {
      await api.delete(`/users/${userId}`);
      setReceptionists(prev => prev.filter(r => r.user_id !== userId));
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: `Receptionist "${username}" deleted successfully.`, type: 'success' }
      }));
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to delete receptionist.';
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: errMsg, type: 'error' }
      }));
    }
  };

  const handleEdit = (user) => {
    setEditingUser({ ...user });
    setModalErrors({});
    setModalError('');
    setShowEditModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setModalErrors({});
    setModalError('');

    // Validate
    const errors = {};
    const trimmedName = editingUser.full_name?.trim();
    if (!trimmedName) {
      errors.full_name = 'Full Name is required';
    } else if (!/^[a-zA-Z\s.\-']+$/.test(trimmedName)) {
      errors.full_name = 'Full Name contains invalid characters';
    }

    const trimmedEmail = editingUser.email?.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Invalid email format';
    }

    const rawPhone = editingUser.phone?.trim() || '';
    if (rawPhone && (!/^\d+$/.test(rawPhone) || rawPhone.length < 10 || rawPhone.length > 15)) {
      errors.phone = 'Phone must be 10–15 digits';
    }

    if (Object.keys(errors).length > 0) {
      setModalErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await api.put(`/users/${editingUser.user_id}`, {
        full_name: trimmedName,
        email: trimmedEmail || null,
        phone: rawPhone || null
      });
      setReceptionists(prev =>
        prev.map(r => r.user_id === editingUser.user_id ? updated.data : r)
      );
      fetchReceptionists(); // refresh to get updated data
      setShowEditModal(false);
      setEditingUser(null);
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: 'Receptionist updated successfully!', type: 'success' }
      }));
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to update receptionist.';
      setModalError(errMsg);
      if (typeof errMsg === 'string' && errMsg.toLowerCase().includes('email')) {
        setModalErrors({ email: 'Email already registered to another account.' });
      }
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { message: errMsg, type: 'error' }
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter
  const filtered = receptionists.filter(r =>
    r.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    r.username?.toLowerCase().includes(search.toLowerCase()) ||
    r.email?.toLowerCase().includes(search.toLowerCase()) ||
    r.phone?.includes(search)
  );

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const formatDate = (isoString) => {
    if (!isoString) return '—';
    return new Date(isoString).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="skeleton" style={{ height: '36px', width: '200px' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="skeleton" style={{ height: '52px', width: '100%', borderRadius: '12px' }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--surface-900)', margin: 0 }}>
          Receptionist Registry
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>
          Manage all receptionist accounts — {receptionists.length} registered
        </p>
      </div>

      {error && (
        <div className="alert alert-error">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Search Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <input
          type="text"
          placeholder="Search by name, username, email or phone..."
          value={search}
          onChange={handleSearchChange}
          className="form-input"
          style={{ flex: 1, maxWidth: '420px' }}
        />
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
          {filtered.length} result{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      {paginated.length === 0 ? (
        <div style={{
          padding: '48px', textAlign: 'center', borderRadius: '16px',
          border: '1px dashed var(--glass-border)', backgroundColor: 'var(--glass-bg)'
        }}>
          <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', margin: 0 }}>
            {search ? 'No receptionists match your search.' : 'No receptionists registered yet.'}
          </p>
        </div>
      ) : (
        <div className="modern-table-container">
          <table className="modern-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Full Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Registered</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map(r => (
                <tr key={r.user_id}>
                  <td>
                    <span style={{
                      backgroundColor: 'var(--primary-50)', color: 'var(--primary-700)',
                      border: '1px solid var(--primary-200)', borderRadius: '6px',
                      padding: '2px 8px', fontSize: '0.8rem', fontWeight: '700'
                    }}>
                      #{r.user_id}
                    </span>
                  </td>
                  <td style={{ fontWeight: '600', color: 'var(--surface-900)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '32px', height: '32px', borderRadius: '50%',
                        background: 'linear-gradient(135deg, #a78bfa, #8b5cf6)',
                        color: 'white', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontWeight: 'bold', fontSize: '0.8rem', flexShrink: 0
                      }}>
                        {r.full_name?.[0]?.toUpperCase() || '?'}
                      </div>
                      <span>{r.full_name}</span>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      @{r.username}
                    </span>
                  </td>
                  <td>{r.email || <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>None</span>}</td>
                  <td>{r.phone || <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>None</span>}</td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {formatDate(r.created_at)}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleEdit(r)}
                        className="btn btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px' }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(r.user_id, r.username)}
                        className="btn btn-danger"
                        style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px' }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="btn btn-secondary"
            style={{ padding: '6px 14px', fontSize: '0.85rem', opacity: currentPage === 1 ? 0.5 : 1 }}
          >
            ← Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`btn ${currentPage === page ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '6px 12px', fontSize: '0.85rem', minWidth: '36px' }}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="btn btn-secondary"
            style={{ padding: '6px 14px', fontSize: '0.85rem', opacity: currentPage === totalPages ? 0.5 : 1 }}
          >
            Next →
          </button>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && editingUser && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div className="glass-panel" style={{
            padding: '30px', width: '90%', maxWidth: '440px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
          }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '6px', color: 'var(--surface-900)', fontWeight: '800' }}>
              Edit Receptionist
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
              @{editingUser.username} — username cannot be changed
            </p>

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
                  value={editingUser.full_name}
                  onChange={(e) => {
                    setEditingUser(p => ({ ...p, full_name: e.target.value }));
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
                <label className="form-label">Email</label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={editingUser.email || ''}
                  onChange={(e) => {
                    setEditingUser(p => ({ ...p, email: e.target.value }));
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
                <label className="form-label">Phone</label>
                <input
                  type="text"
                  placeholder="e.g. 5551234567"
                  value={editingUser.phone || ''}
                  onChange={(e) => {
                    setEditingUser(p => ({ ...p, phone: e.target.value }));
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

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                <button
                  onClick={handleUpdate}
                  className="btn btn-success"
                  disabled={isSubmitting}
                  style={{
                    flex: 1, padding: '12px',
                    opacity: isSubmitting ? 0.8 : 1,
                    cursor: isSubmitting ? 'not-allowed' : 'pointer'
                  }}
                >
                  {isSubmitting ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                      <span className="pulse" style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'white' }} />
                      <span>Saving...</span>
                    </div>
                  ) : 'Save Changes'}
                </button>
                <button
                  onClick={() => { setShowEditModal(false); setModalErrors({}); setModalError(''); }}
                  className="btn btn-secondary"
                  style={{ flex: 1, padding: '12px' }}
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

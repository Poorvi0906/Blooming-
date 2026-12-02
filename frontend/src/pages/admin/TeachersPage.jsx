import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '../../components/StatusMessage';
import api from '../../services/api';

const initialForm = {
  name: '',
  email: '',
  password: '',
  role: 'teacher',
  phone: '',
  assignedClasses: [],
};

function TeachersPage() {
  const [roleFilter, setRoleFilter] = useState('teacher');
  const [users, setUsers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async (activeRole = roleFilter) => {
    setLoading(true);
    setError('');
    try {
      const [userRes, clsRes] = await Promise.all([
        api.get(`/users?role=${activeRole}`),
        api.get('/classes'),
      ]);
      setUsers(userRes.data.users || []);
      setClasses(clsRes.data.classes || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load staff & parents.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(roleFilter);
  }, [roleFilter]);

  const handleClassToggle = (classId) => {
    setForm((prev) => {
      const exists = prev.assignedClasses.includes(classId);
      return {
        ...prev,
        assignedClasses: exists
          ? prev.assignedClasses.filter((id) => id !== classId)
          : [...prev.assignedClasses, classId],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name.trim() || (!editingId && (!form.email.trim() || form.password.length < 6))) {
      setError('Name, valid email, and password (min 6 chars) are required.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/users/${editingId}`, {
          name: form.name,
          phone: form.phone,
          assignedClasses: form.role === 'teacher' ? form.assignedClasses : [],
        });
        setSuccess('User updated successfully.');
      } else {
        await api.post('/users', form);
        setSuccess(`${form.role === 'teacher' ? 'Teacher' : 'Parent'} account created.`);
      }
      setForm({ ...initialForm, role: roleFilter });
      setEditingId(null);
      await loadData(roleFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save user.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (u) => {
    setEditingId(u._id);
    setForm({
      name: u.name,
      email: u.email,
      password: '',
      role: u.role,
      phone: u.phone || '',
      assignedClasses: (u.assignedClasses || []).map((c) => c._id || c),
    });
    setError('');
    setSuccess('');
  };

  const handleToggleStatus = async (id) => {
    setError('');
    try {
      await api.patch(`/users/${id}/status`);
      await loadData(roleFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    }
  };

  return (
    <DashboardLayout title="Teachers & Parents">
      <div className="page-header">
        <h1>Teachers &amp; Parent Accounts</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className={`btn ${roleFilter === 'teacher' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setRoleFilter('teacher');
              setEditingId(null);
              setForm({ ...initialForm, role: 'teacher' });
            }}
          >
            Teachers
          </button>
          <button
            type="button"
            className={`btn ${roleFilter === 'parent' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setRoleFilter('parent');
              setEditingId(null);
              setForm({ ...initialForm, role: 'parent' });
            }}
          >
            Parents
          </button>
        </div>
      </div>

      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <section className="card">
        <h2>{editingId ? 'Edit Account' : `Add ${form.role === 'teacher' ? 'Teacher' : 'Parent'}`}</h2>
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="usr-name">Full Name</label>
              <input
                id="usr-name"
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            {!editingId && (
              <>
                <div className="form-group">
                  <label htmlFor="usr-email">Email</label>
                  <input
                    id="usr-email"
                    className="input"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="usr-pass">Initial Password</label>
                  <input
                    id="usr-pass"
                    className="input"
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="usr-phone">Phone</label>
              <input
                id="usr-phone"
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>

          {form.role === 'teacher' && (
            <div className="form-group">
              <label>Assigned Classes</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {classes.length === 0 && <span>Create classes first to assign them here.</span>}
                {classes.map((c) => (
                  <label key={c._id} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 400 }}>
                    <input
                      type="checkbox"
                      checked={form.assignedClasses.includes(c._id)}
                      onChange={() => handleClassToggle(c._id)}
                    />
                    {c.name}
                  </label>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Account' : 'Create Account'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm({ ...initialForm, role: roleFilter });
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {loading ? (
        <LoadingState message="Loading accounts..." />
      ) : users.length === 0 ? (
        <EmptyState message={`No ${roleFilter} accounts found.`} />
      ) : (
        <section className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                {roleFilter === 'teacher' && <th>Assigned Classes</th>}
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td>{u.phone || '—'}</td>
                  {roleFilter === 'teacher' && (
                    <td>
                      {u.assignedClasses?.length
                        ? u.assignedClasses.map((c) => c.name).join(', ')
                        : 'None'}
                    </td>
                  )}
                  <td>
                    <span className={`badge ${u.isActive ? 'badge-success' : 'badge-warning'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => handleEdit(u)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleToggleStatus(u._id)}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </DashboardLayout>
  );
}

export default TeachersPage;

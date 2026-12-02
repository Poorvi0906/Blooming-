import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '../../components/StatusMessage';
import api from '../../services/api';

const initialForm = {
  admissionNumber: '',
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: 'female',
  classId: '',
  parents: [],
  notes: '',
};

function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [parents, setParents] = useState([]);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadMetaAndStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (classFilter) params.append('classId', classFilter);
      if (statusFilter) params.append('status', statusFilter);

      const [stuRes, clsRes, parRes] = await Promise.all([
        api.get(`/students?${params.toString()}`),
        api.get('/classes'),
        api.get('/users?role=parent'),
      ]);
      setStudents(stuRes.data.students || []);
      setClasses(clsRes.data.classes || []);
      setParents(parRes.data.users || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMetaAndStudents();
  }, [classFilter, statusFilter]);

  const handleParentToggle = (parentId) => {
    setForm((prev) => {
      const exists = prev.parents.includes(parentId);
      return {
        ...prev,
        parents: exists
          ? prev.parents.filter((id) => id !== parentId)
          : [...prev.parents, parentId],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.admissionNumber.trim() || !form.firstName.trim() || !form.lastName.trim() || !form.dateOfBirth) {
      setError('Admission number, full name, and date of birth are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        classId: form.classId || null,
      };
      if (editingId) {
        await api.put(`/students/${editingId}`, payload);
        setSuccess('Student updated successfully.');
      } else {
        await api.post('/students', payload);
        setSuccess('Student registered successfully.');
      }
      setForm(initialForm);
      setEditingId(null);
      await loadMetaAndStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save student.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (s) => {
    setEditingId(s._id);
    setForm({
      admissionNumber: s.admissionNumber,
      firstName: s.firstName,
      lastName: s.lastName,
      dateOfBirth: s.dateOfBirth ? s.dateOfBirth.slice(0, 10) : '',
      gender: s.gender || 'female',
      classId: s.classId?._id || '',
      parents: (s.parents || []).map((p) => p._id || p),
      notes: s.notes || '',
    });
    setError('');
    setSuccess('');
  };

  const handleToggleStatus = async (id) => {
    setError('');
    try {
      await api.patch(`/students/${id}/status`);
      await loadMetaAndStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    }
  };

  return (
    <DashboardLayout title="Student Management">
      <div className="page-header">
        <h1>Students</h1>
      </div>

      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <section className="card">
        <h2>{editingId ? 'Edit Student' : 'Register New Student'}</h2>
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="stu-adm">Admission No.</label>
              <input
                id="stu-adm"
                className="input"
                value={form.admissionNumber}
                onChange={(e) => setForm({ ...form, admissionNumber: e.target.value })}
                disabled={Boolean(editingId)}
                placeholder="BB-2026-001"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="stu-fn">First Name</label>
              <input
                id="stu-fn"
                className="input"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="stu-ln">Last Name</label>
              <input
                id="stu-ln"
                className="input"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="stu-dob">Date of Birth</label>
              <input
                id="stu-dob"
                className="input"
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="stu-gender">Gender</label>
              <select
                id="stu-gender"
                className="select"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="stu-class">Assign Class</label>
              <select
                id="stu-class"
                className="select"
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
              >
                <option value="">Unassigned</option>
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.ageGroup})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Link Parent Accounts</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              {parents.length === 0 && <span>No parent accounts created yet (create them under Teachers &amp; Parents).</span>}
              {parents.map((p) => (
                <label key={p._id} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 400 }}>
                  <input
                    type="checkbox"
                    checked={form.parents.includes(p._id)}
                    onChange={() => handleParentToggle(p._id)}
                  />
                  {p.name} ({p.email})
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="stu-notes">General Notes (Optional)</label>
            <input
              id="stu-notes"
              className="input"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. Peanut allergy, loves storytelling"
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Student' : 'Register Student'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm(initialForm);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="filter-search">Search Name / Admission No.</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                id="filter-search"
                className="input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
              />
              <button type="button" className="btn btn-secondary" onClick={loadMetaAndStudents}>
                Search
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="filter-class">Filter by Class</label>
            <select
              id="filter-class"
              className="select"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
            >
              <option value="">All Classes</option>
              {classes.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="filter-status">Filter by Status</label>
            <select
              id="filter-status"
              className="select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </section>

      {loading ? (
        <LoadingState message="Loading students..." />
      ) : students.length === 0 ? (
        <EmptyState message="No students match your current filters." />
      ) : (
        <section className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Admission No.</th>
                <th>Name</th>
                <th>Class</th>
                <th>Linked Parents</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id}>
                  <td>{s.admissionNumber}</td>
                  <td><strong>{s.firstName} {s.lastName}</strong></td>
                  <td>{s.classId?.name || 'Unassigned'}</td>
                  <td>
                    {s.parents?.length
                      ? s.parents.map((p) => p.name).join(', ')
                      : 'Not linked'}
                  </td>
                  <td>
                    <span className={`badge ${s.status === 'active' ? 'badge-success' : 'badge-warning'}`}>
                      {s.status}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => handleEdit(s)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleToggleStatus(s._id)}
                    >
                      {s.status === 'active' ? 'Deactivate' : 'Activate'}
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

export default StudentsPage;

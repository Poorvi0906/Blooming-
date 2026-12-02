import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '../../components/StatusMessage';
import api from '../../services/api';

const initialForm = {
  name: '',
  ageGroup: '',
  academicYear: '2026-2027',
  capacity: 20,
  teachers: [],
};

function ClassesPage() {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [clsRes, tchRes] = await Promise.all([
        api.get('/classes'),
        api.get('/users?role=teacher'),
      ]);
      setClasses(clsRes.data.classes || []);
      setTeachers(tchRes.data.users || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load classes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleTeacherToggle = (teacherId) => {
    setForm((prev) => {
      const exists = prev.teachers.includes(teacherId);
      return {
        ...prev,
        teachers: exists
          ? prev.teachers.filter((id) => id !== teacherId)
          : [...prev.teachers, teacherId],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name.trim() || !form.ageGroup.trim()) {
      setError('Class name and age group are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        capacity: Number(form.capacity) || 20,
      };
      if (editingId) {
        await api.put(`/classes/${editingId}`, payload);
        setSuccess('Class updated successfully.');
      } else {
        await api.post('/classes', payload);
        setSuccess('Class created successfully.');
      }
      setForm(initialForm);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save class.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cls) => {
    setEditingId(cls._id);
    setForm({
      name: cls.name,
      ageGroup: cls.ageGroup,
      academicYear: cls.academicYear || '2026-2027',
      capacity: cls.capacity || 20,
      teachers: (cls.teachers || []).map((t) => t._id || t),
    });
    setError('');
    setSuccess('');
  };

  const handleDelete = async (id) => {
    setError('');
    setSuccess('');
    try {
      await api.delete(`/classes/${id}`);
      setSuccess('Class removed.');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete class.');
    }
  };

  return (
    <DashboardLayout title="Class Management">
      <div className="page-header">
        <h1>Preschool Classes</h1>
      </div>

      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <section className="card">
        <h2>{editingId ? 'Edit Class' : 'Create New Class'}</h2>
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="cls-name">Class Name</label>
              <input
                id="cls-name"
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Nursery A"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="cls-age">Age Group</label>
              <input
                id="cls-age"
                className="input"
                value={form.ageGroup}
                onChange={(e) => setForm({ ...form, ageGroup: e.target.value })}
                placeholder="e.g. 3-4 years"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="cls-year">Academic Year</label>
              <input
                id="cls-year"
                className="input"
                value={form.academicYear}
                onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="cls-cap">Capacity</label>
              <input
                id="cls-cap"
                className="input"
                type="number"
                min="1"
                max="100"
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Assign Teachers</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              {teachers.length === 0 && <span>No teachers created yet.</span>}
              {teachers.map((t) => (
                <label key={t._id} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 400 }}>
                  <input
                    type="checkbox"
                    checked={form.teachers.includes(t._id)}
                    onChange={() => handleTeacherToggle(t._id)}
                  />
                  {t.name}
                </label>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Class' : 'Create Class'}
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

      {loading ? (
        <LoadingState message="Loading classes..." />
      ) : classes.length === 0 ? (
        <EmptyState message="No preschool classes created yet." />
      ) : (
        <section className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Class</th>
                <th>Age Group</th>
                <th>Year</th>
                <th>Assigned Teachers</th>
                <th>Students</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((cls) => (
                <tr key={cls._id}>
                  <td><strong>{cls.name}</strong></td>
                  <td>{cls.ageGroup}</td>
                  <td>{cls.academicYear}</td>
                  <td>
                    {cls.teachers?.length
                      ? cls.teachers.map((t) => t.name).join(', ')
                      : 'Unassigned'}
                  </td>
                  <td>
                    {cls.studentCount || 0} / {cls.capacity}
                  </td>
                  <td style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => handleEdit(cls)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-danger" onClick={() => handleDelete(cls._id)}>
                      Delete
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

export default ClassesPage;

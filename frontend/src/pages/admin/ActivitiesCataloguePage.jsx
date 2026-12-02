import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '../../components/StatusMessage';
import { ACTIVITY_CATEGORIES, DEVELOPMENTAL_AREAS } from '../../utils/constants';
import api from '../../services/api';

const initialForm = {
  title: '',
  category: ACTIVITY_CATEGORIES[0],
  description: '',
  developmentalAreas: [],
};

function ActivitiesCataloguePage() {
  const [activities, setActivities] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadActivities = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/activities');
      setActivities(res.data.activities || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load activity catalogue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();
  }, []);

  const toggleArea = (area) => {
    setForm((prev) => {
      const exists = prev.developmentalAreas.includes(area);
      return {
        ...prev,
        developmentalAreas: exists
          ? prev.developmentalAreas.filter((a) => a !== area)
          : [...prev.developmentalAreas, area],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.title.trim() || form.developmentalAreas.length === 0) {
      setError('Activity title and at least one developmental area are required.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/activities/${editingId}`, form);
        setSuccess('Activity updated.');
      } else {
        await api.post('/activities', form);
        setSuccess('Activity added to catalogue.');
      }
      setForm(initialForm);
      setEditingId(null);
      await loadActivities();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save activity.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (act) => {
    setEditingId(act._id);
    setForm({
      title: act.title,
      category: act.category,
      description: act.description || '',
      developmentalAreas: act.developmentalAreas || [],
    });
  };

  const handleToggleActive = async (id) => {
    try {
      await api.delete(`/activities/${id}`);
      await loadActivities();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update activity status.');
    }
  };

  return (
    <DashboardLayout title="Activity Catalogue">
      <div className="page-header">
        <h1>Classroom Activity Catalogue</h1>
      </div>

      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <section className="card">
        <h2>{editingId ? 'Edit Activity' : 'Add Classroom Activity'}</h2>
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="act-title">Activity Title</label>
              <input
                id="act-title"
                className="input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Picture Book Storytelling"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="act-cat">Category</label>
              <select
                id="act-cat"
                className="select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {ACTIVITY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="act-desc">Description</label>
            <textarea
              id="act-desc"
              className="textarea"
              rows="2"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Brief classroom guidance..."
            />
          </div>

          <div className="form-group">
            <label>Mapped Developmental Areas</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              {DEVELOPMENTAL_AREAS.map((area) => (
                <label key={area} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 400 }}>
                  <input
                    type="checkbox"
                    checked={form.developmentalAreas.includes(area)}
                    onChange={() => toggleArea(area)}
                  />
                  {area}
                </label>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Activity' : 'Add Activity'}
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
        <LoadingState message="Loading activity catalogue..." />
      ) : activities.length === 0 ? (
        <EmptyState message="No activities in the catalogue yet." />
      ) : (
        <section className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Developmental Areas</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {activities.map((a) => (
                <tr key={a._id}>
                  <td><strong>{a.title}</strong></td>
                  <td>{a.category}</td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                      {a.developmentalAreas.map((area) => (
                        <span key={area} className="badge badge-info">
                          {area}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${a.isActive ? 'badge-success' : 'badge-warning'}`}>
                      {a.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => handleEdit(a)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleToggleActive(a._id)}
                    >
                      {a.isActive ? 'Disable' : 'Enable'}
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

export default ActivitiesCataloguePage;

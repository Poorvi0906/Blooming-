import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '../../components/StatusMessage';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const initialForm = {
  title: '',
  message: '',
  targetAudience: 'all',
  priority: 'normal',
};

function AnnouncementsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [announcements, setAnnouncements] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadAnnouncements = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/announcements');
      setAnnouncements(res.data.announcements || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.title.trim() || !form.message.trim()) {
      setError('Title and message are required.');
      return;
    }

    setSaving(true);
    try {
      await api.post('/announcements', form);
      setSuccess('Announcement published.');
      setForm(initialForm);
      await loadAnnouncements();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to publish announcement.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/announcements/${id}`);
      await loadAnnouncements();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete announcement.');
    }
  };

  return (
    <DashboardLayout title="Announcements">
      <div className="page-header">
        <h1>Preschool Announcements</h1>
      </div>

      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      {isAdmin && (
        <section className="card">
          <h2>Publish Announcement</h2>
          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="ann-title">Title</label>
                <input
                  id="ann-title"
                  className="input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="ann-aud">Audience</label>
                <select
                  id="ann-aud"
                  className="select"
                  value={form.targetAudience}
                  onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
                >
                  <option value="all">All (Teachers &amp; Parents)</option>
                  <option value="teachers">Teachers Only</option>
                  <option value="parents">Parents Only</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="ann-pri">Priority</label>
                <select
                  id="ann-pri"
                  className="select"
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                >
                  <option value="normal">Normal</option>
                  <option value="important">Important</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="ann-msg">Message</label>
              <textarea
                id="ann-msg"
                className="textarea"
                rows="3"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                required
              />
            </div>

            <div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Publishing...' : 'Publish Announcement'}
              </button>
            </div>
          </form>
        </section>
      )}

      {loading ? (
        <LoadingState message="Loading announcements..." />
      ) : announcements.length === 0 ? (
        <EmptyState message="No announcements posted yet." />
      ) : (
        <div className="form-stack">
          {announcements.map((a) => (
            <article key={a._id} className="card">
              <div className="page-header">
                <div>
                  <h3>{a.title}</h3>
                  <small style={{ color: 'var(--color-muted)' }}>
                    Audience: {a.targetAudience} • {new Date(a.createdAt).toLocaleDateString()}
                  </small>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span
                    className={`badge ${a.priority === 'important' ? 'badge-warning' : 'badge-info'}`}
                  >
                    {a.priority}
                  </span>
                  {isAdmin && (
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => handleDelete(a._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
              <p style={{ marginTop: '0.75rem' }}>{a.message}</p>
            </article>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export default AnnouncementsPage;

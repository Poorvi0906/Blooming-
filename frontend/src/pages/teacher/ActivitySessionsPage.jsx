import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '../../components/StatusMessage';
import api from '../../services/api';

function ActivitySessionsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [classes, setClasses] = useState([]);
  const [activities, setActivities] = useState([]);
  const [students, setStudents] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [form, setForm] = useState({
    classId: '',
    activityId: '',
    date: today,
    participants: [],
    notes: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadInitial = async () => {
    setLoading(true);
    try {
      const [clsRes, actRes, sesRes] = await Promise.all([
        api.get('/classes'),
        api.get('/activities?activeOnly=true'),
        api.get('/activity-sessions'),
      ]);
      const clsList = clsRes.data.classes || [];
      const actList = actRes.data.activities || [];
      setClasses(clsList);
      setActivities(actList);
      setSessions(sesRes.data.sessions || []);

      setForm((prev) => ({
        ...prev,
        classId: prev.classId || clsList[0]?._id || '',
        activityId: prev.activityId || actList[0]?._id || '',
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load activity sessions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitial();
  }, []);

  useEffect(() => {
    if (!form.classId) {
      setStudents([]);
      return;
    }
    const loadStudents = async () => {
      try {
        const res = await api.get(`/students?classId=${form.classId}&status=active`);
        const list = res.data.students || [];
        setStudents(list);
        setForm((prev) => ({ ...prev, participants: list.map((s) => s._id) }));
      } catch {
        setStudents([]);
      }
    };
    loadStudents();
  }, [form.classId]);

  const toggleParticipant = (studentId) => {
    setForm((prev) => {
      const exists = prev.participants.includes(studentId);
      return {
        ...prev,
        participants: exists
          ? prev.participants.filter((id) => id !== studentId)
          : [...prev.participants, studentId],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.classId || !form.activityId || !form.date) {
      setError('Class, activity, and date are required.');
      return;
    }

    setSaving(true);
    try {
      await api.post('/activity-sessions', form);
      setSuccess('Classroom activity session logged.');
      setForm((prev) => ({ ...prev, notes: '' }));
      const sesRes = await api.get('/activity-sessions');
      setSessions(sesRes.data.sessions || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to log session.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Classroom Activity Sessions">
      <div className="page-header">
        <h1>Activity Sessions</h1>
      </div>

      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <section className="card">
        <h2>Log Classroom Activity Session</h2>
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="ses-class">Class</label>
              <select
                id="ses-class"
                className="select"
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
              >
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="ses-act">Activity</label>
              <select
                id="ses-act"
                className="select"
                value={form.activityId}
                onChange={(e) => setForm({ ...form, activityId: e.target.value })}
              >
                {activities.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.title} ({a.category})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="ses-date">Date</label>
              <input
                id="ses-date"
                className="input"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Participating Students ({form.participants.length} selected)</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              {students.map((s) => (
                <label key={s._id} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 400 }}>
                  <input
                    type="checkbox"
                    checked={form.participants.includes(s._id)}
                    onChange={() => toggleParticipant(s._id)}
                  />
                  {s.firstName} {s.lastName}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="ses-notes">Session Notes</label>
            <textarea
              id="ses-notes"
              className="textarea"
              rows="2"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Highlights from today's activity..."
            />
          </div>

          <div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Logging...' : 'Log Activity Session'}
            </button>
          </div>
        </form>
      </section>

      {loading ? (
        <LoadingState message="Loading recent sessions..." />
      ) : sessions.length === 0 ? (
        <EmptyState message="No classroom activity sessions logged yet." />
      ) : (
        <section className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Activity</th>
                <th>Class</th>
                <th>Developmental Areas</th>
                <th>Participants</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s._id}>
                  <td>{s.date}</td>
                  <td><strong>{s.activityId?.title}</strong></td>
                  <td>{s.classId?.name}</td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                      {(s.activityId?.developmentalAreas || []).map((area) => (
                        <span key={area} className="badge badge-info">
                          {area}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>{s.participants?.length || 0} students</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </DashboardLayout>
  );
}

export default ActivitySessionsPage;

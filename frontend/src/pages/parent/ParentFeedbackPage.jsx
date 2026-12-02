import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '../../components/StatusMessage';
import api from '../../services/api';

const MOODS = ['Happy', 'Calm', 'Energetic', 'Tired', 'Needs Extra Care'];

function ParentFeedbackPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [children, setChildren] = useState([]);
  const [entries, setEntries] = useState([]);
  const [studentId, setStudentId] = useState('');
  const [date, setDate] = useState(today);
  const [mood, setMood] = useState('Happy');
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [stuRes, fbRes] = await Promise.all([
        api.get('/students'),
        api.get('/parent-feedback'),
      ]);
      const list = stuRes.data.students || [];
      setChildren(list);
      setEntries(fbRes.data.entries || []);
      if (list.length > 0 && !studentId) {
        setStudentId(list[0]._id);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load daily feedback.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!studentId || !feedback.trim()) {
      setError('Please select a child and enter your daily behaviour note.');
      return;
    }

    setSaving(true);
    try {
      await api.post('/parent-feedback', {
        studentId,
        date,
        mood,
        feedback: feedback.trim(),
      });
      setSuccess('Daily behaviour note shared with your child’s teacher.');
      setFeedback('');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to submit feedback.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/parent-feedback/${id}`);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete entry.');
    }
  };

  return (
    <DashboardLayout title="Daily Behaviour & Home Feedback">
      <div className="page-header">
        <h1>Share Daily Behaviour &amp; Feedback</h1>
      </div>

      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <section className="card">
        <h2>Write Daily Note for Teacher</h2>
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="pf-child">Child</label>
              <select
                id="pf-child"
                className="select"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
              >
                {children.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.firstName} {c.lastName} ({c.classId?.name || 'Unassigned'})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="pf-date">Date</label>
              <input
                id="pf-date"
                className="input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="pf-mood">Child&apos;s Mood / Energy</label>
              <select
                id="pf-mood"
                className="select"
                value={mood}
                onChange={(e) => setMood(e.target.value)}
              >
                {MOODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="pf-note">Daily Behaviour &amp; Home Observations</label>
            <textarea
              id="pf-note"
              className="textarea"
              rows="3"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Share sleep, appetite, mood, or anything the teacher should know today..."
              required
            />
          </div>

          <div>
            <button type="submit" className="btn btn-primary" disabled={saving || children.length === 0}>
              {saving ? 'Submitting...' : 'Submit Daily Feedback'}
            </button>
          </div>
        </form>
      </section>

      {loading ? (
        <LoadingState message="Loading your submitted notes..." />
      ) : entries.length === 0 ? (
        <EmptyState message="No daily behaviour notes submitted yet." />
      ) : (
        <section className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Child</th>
                <th>Mood</th>
                <th>Feedback</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e._id}>
                  <td>{e.date}</td>
                  <td>
                    <strong>
                      {e.studentId?.firstName} {e.studentId?.lastName}
                    </strong>
                  </td>
                  <td>
                    <span className="badge badge-info">{e.mood}</span>
                  </td>
                  <td>{e.feedback}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => handleDelete(e._id)}
                    >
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

export default ParentFeedbackPage;

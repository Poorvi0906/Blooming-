import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '../../components/StatusMessage';
import { DEVELOPMENTAL_AREAS, OBSERVATION_RUBRIC } from '../../utils/constants';
import api from '../../services/api';

function ObservationsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [observations, setObservations] = useState([]);

  const [classId, setClassId] = useState('');
  const [studentId, setStudentId] = useState('');
  const [activitySessionId, setActivitySessionId] = useState('');
  const [date, setDate] = useState(today);
  const [selectedRatings, setSelectedRatings] = useState({});
  const [feedback, setFeedback] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadObservations = async () => {
    try {
      const res = await api.get('/observations');
      setObservations(res.data.observations || []);
    } catch {
      setObservations([]);
    }
  };

  useEffect(() => {
    const loadInitial = async () => {
      setLoading(true);
      try {
        const [clsRes, obsRes] = await Promise.all([
          api.get('/classes'),
          api.get('/observations'),
        ]);
        const clsList = clsRes.data.classes || [];
        setClasses(clsList);
        setObservations(obsRes.data.observations || []);
        if (clsList.length > 0) {
          setClassId(clsList[0]._id);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load classes.');
      } finally {
        setLoading(false);
      }
    };
    loadInitial();
  }, []);

  useEffect(() => {
    if (!classId) return;
    const loadClassDetails = async () => {
      try {
        const [stuRes, sesRes] = await Promise.all([
          api.get(`/students?classId=${classId}&status=active`),
          api.get(`/activity-sessions?classId=${classId}`),
        ]);
        const stuList = stuRes.data.students || [];
        setStudents(stuList);
        setSessions(sesRes.data.sessions || []);
        setStudentId(stuList[0]?._id || '');
        setActivitySessionId('');
      } catch {
        setStudents([]);
        setSessions([]);
      }
    };
    loadClassDetails();
  }, [classId]);

  const handleSessionChange = (sesId) => {
    setActivitySessionId(sesId);
    const chosen = sessions.find((s) => s._id === sesId);
    if (chosen?.date) {
      setDate(chosen.date);
    }
    if (chosen?.activityId?.developmentalAreas) {
      const prefilled = {};
      chosen.activityId.developmentalAreas.forEach((area) => {
        prefilled[area] = selectedRatings[area] || 3;
      });
      setSelectedRatings(prefilled);
    }
  };

  const handleRatingChange = (area, level) => {
    setSelectedRatings((prev) => {
      const copy = { ...prev };
      if (!level) {
        delete copy[area];
      } else {
        copy[area] = Number(level);
      }
      return copy;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const ratings = Object.entries(selectedRatings).map(([area, level]) => ({
      area,
      level,
    }));

    if (!studentId || ratings.length === 0 || !feedback.trim()) {
      setError('Select a student, rate at least one developmental area, and enter feedback.');
      return;
    }

    setSaving(true);
    try {
      await api.post('/observations', {
        studentId,
        classId,
        activitySessionId: activitySessionId || null,
        date,
        ratings,
        feedback: feedback.trim(),
      });
      setSuccess('Observation recorded successfully.');
      setFeedback('');
      setSelectedRatings({});
      await loadObservations();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save observation.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/observations/${id}`);
      await loadObservations();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete observation.');
    }
  };

  return (
    <DashboardLayout title="Observations & Feedback">
      <div className="page-header">
        <h1>Structured Classroom Observations</h1>
      </div>

      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <section className="card">
        <h2>Record Observation (1–4 Educational Rubric)</h2>
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="obs-class">Class</label>
              <select
                id="obs-class"
                className="select"
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
              >
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="obs-session">Activity Session (Optional)</label>
              <select
                id="obs-session"
                className="select"
                value={activitySessionId}
                onChange={(e) => handleSessionChange(e.target.value)}
              >
                <option value="">General Classroom Observation</option>
                {sessions.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.date} — {s.activityId?.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="obs-student">Student</label>
              <select
                id="obs-student"
                className="select"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
              >
                {students.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.firstName} {s.lastName} ({s.admissionNumber})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="obs-date">Date</label>
              <input
                id="obs-date"
                className="input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Developmental Areas Observed (Leave unobserved areas blank)</label>
            <div className="form-grid">
              {DEVELOPMENTAL_AREAS.map((area) => (
                <div key={area} className="form-group">
                  <label htmlFor={`rate-${area}`} style={{ fontWeight: 500 }}>
                    {area}
                  </label>
                  <select
                    id={`rate-${area}`}
                    className="select"
                    value={selectedRatings[area] || ''}
                    onChange={(e) => handleRatingChange(area, e.target.value)}
                  >
                    <option value="">Not observed</option>
                    {OBSERVATION_RUBRIC.map((r) => (
                      <option key={r.level} value={r.level}>
                        {r.level} — {r.label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="obs-feedback">Teacher Feedback</label>
            <textarea
              id="obs-feedback"
              className="textarea"
              rows="3"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Describe the child's participation, strengths, and next steps..."
              required
            />
          </div>

          <div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Observation'}
            </button>
          </div>
        </form>
      </section>

      {loading ? (
        <LoadingState message="Loading observations..." />
      ) : observations.length === 0 ? (
        <EmptyState message="No observations recorded yet." />
      ) : (
        <section className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Student</th>
                <th>Ratings</th>
                <th>Feedback</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {observations.map((o) => (
                <tr key={o._id}>
                  <td>{o.date}</td>
                  <td>
                    <strong>
                      {o.studentId?.firstName} {o.studentId?.lastName}
                    </strong>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                      {(o.ratings || []).map((r) => (
                        <span key={r.area} className="badge badge-info">
                          {r.area}: {r.level}/4
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>{o.feedback}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => handleDelete(o._id)}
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

export default ObservationsPage;

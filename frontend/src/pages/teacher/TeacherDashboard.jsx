import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';
import { ErrorAlert, LoadingState } from '../../components/StatusMessage';
import api from '../../services/api';

function TeacherDashboard() {
  const [classes, setClasses] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [observations, setObservations] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [clsRes, sesRes, obsRes, annRes] = await Promise.all([
          api.get('/classes'),
          api.get('/activity-sessions'),
          api.get('/observations'),
          api.get('/announcements'),
        ]);
        setClasses(clsRes.data.classes || []);
        setSessions(sesRes.data.sessions || []);
        setObservations(obsRes.data.observations || []);
        setAnnouncements((annRes.data.announcements || []).slice(0, 3));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load classroom summary.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <DashboardLayout title="Teacher Dashboard">
      <div className="page-header">
        <h1>Classroom Overview</h1>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Link className="btn btn-primary" to="/teacher/attendance">Mark Attendance</Link>
          <Link className="btn btn-secondary" to="/teacher/sessions">Log Activity</Link>
          <Link className="btn btn-secondary" to="/teacher/observations">Record Observation</Link>
        </div>
      </div>

      <ErrorAlert message={error} />

      {loading ? (
        <LoadingState message="Loading your classroom data..." />
      ) : (
        <>
          <section className="stat-grid">
            <StatCard label="Assigned Classes" value={classes.length} />
            <StatCard label="Activity Sessions" value={sessions.length} />
            <StatCard label="Observations Logged" value={observations.length} />
          </section>

          <section className="card">
            <h2>Assigned Classes</h2>
            {classes.length === 0 ? (
              <p style={{ color: 'var(--color-muted)', marginTop: '0.5rem' }}>
                No classes assigned yet. Contact Admin.
              </p>
            ) : (
              <div className="table-wrap" style={{ marginTop: '0.75rem' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Class</th>
                      <th>Age Group</th>
                      <th>Active Students</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classes.map((c) => (
                      <tr key={c._id}>
                        <td><strong>{c.name}</strong></td>
                        <td>{c.ageGroup}</td>
                        <td>{c.studentCount || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="card">
            <h2>Recent Announcements</h2>
            {announcements.length === 0 ? (
              <p style={{ color: 'var(--color-muted)', marginTop: '0.5rem' }}>
                No announcements right now.
              </p>
            ) : (
              <ul style={{ marginTop: '0.75rem', paddingLeft: '1.25rem' }}>
                {announcements.map((a) => (
                  <li key={a._id} style={{ marginBottom: '0.4rem' }}>
                    <strong>{a.title}</strong> — {a.message}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </DashboardLayout>
  );
}

export default TeacherDashboard;

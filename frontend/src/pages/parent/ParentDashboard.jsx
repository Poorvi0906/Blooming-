import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';
import { EducationalDisclaimer } from '../../components/AnalyticsCharts';
import { EmptyState, ErrorAlert, LoadingState } from '../../components/StatusMessage';
import api from '../../services/api';

function ParentDashboard() {
  const [children, setChildren] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [attendanceSummary, setAttendanceSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadChildren = async () => {
      try {
        const [stuRes, annRes] = await Promise.all([
          api.get('/students'),
          api.get('/announcements'),
        ]);
        const list = stuRes.data.students || [];
        setChildren(list);
        setAnnouncements((annRes.data.announcements || []).slice(0, 3));
        if (list.length > 0) {
          setSelectedId(list[0]._id);
        } else {
          setLoading(false);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load child records.');
        setLoading(false);
      }
    };
    loadChildren();
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    const loadChildSummary = async () => {
      setLoading(true);
      try {
        const [attRes, anaRes] = await Promise.all([
          api.get(`/attendance/student/${selectedId}`),
          api.get(`/analytics/student/${selectedId}`),
        ]);
        setAttendanceSummary(attRes.data.summary);
        setAnalytics(anaRes.data.analytics);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load child insights.');
      } finally {
        setLoading(false);
      }
    };
    loadChildSummary();
  }, [selectedId]);

  const activeChild = children.find((c) => c._id === selectedId);

  return (
    <DashboardLayout title="Parent Dashboard">
      <div className="page-header">
        <h1>Child Learning Journey</h1>
        <Link className="btn btn-primary" to="/parent/progress">
          View Full Progress Charts
        </Link>
      </div>

      <ErrorAlert message={error} />

      {children.length > 1 && (
        <section className="card">
          <div className="form-group" style={{ maxWidth: 320 }}>
            <label htmlFor="child-select">Select Child</label>
            <select
              id="child-select"
              className="select"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              {children.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.firstName} {c.lastName} ({c.classId?.name || 'Unassigned'})
                </option>
              ))}
            </select>
          </div>
        </section>
      )}

      {loading ? (
        <LoadingState message="Loading your child's dashboard..." />
      ) : !activeChild ? (
        <EmptyState message="No child profile is linked to your account yet. Please contact the preschool Admin." />
      ) : (
        <>
          <section className="card">
            <h2>
              {activeChild.firstName} {activeChild.lastName}
            </h2>
            <p style={{ color: 'var(--color-muted)' }}>
              Admission No: {activeChild.admissionNumber} • Class:{' '}
              {activeChild.classId?.name || 'Unassigned'} ({activeChild.classId?.ageGroup || '—'})
            </p>
          </section>

          <section className="stat-grid">
            <StatCard
              label="Attendance Rate"
              value={
                attendanceSummary?.attendanceRate !== null &&
                attendanceSummary?.attendanceRate !== undefined
                  ? `${attendanceSummary.attendanceRate}%`
                  : 'No records'
              }
              subtitle={`${attendanceSummary?.totalDays || 0} days recorded`}
            />
            <StatCard
              label="Activities Joined"
              value={analytics?.activityParticipation?.totalSessions || 0}
            />
            <StatCard label="Teacher Observations" value={analytics?.totalObservations || 0} />
          </section>

          <EducationalDisclaimer text={analytics?.disclaimer} />

          <section className="card">
            <h2>Recent Teacher Feedback</h2>
            {!analytics?.recentObservations?.length ? (
              <p style={{ color: 'var(--color-muted)', marginTop: '0.5rem' }}>
                No teacher observations recorded yet.
              </p>
            ) : (
              <div className="form-stack" style={{ marginTop: '0.75rem' }}>
                {analytics.recentObservations.slice(0, 4).map((obs) => (
                  <div
                    key={obs._id}
                    style={{
                      borderBottom: '1px solid var(--color-border)',
                      paddingBottom: '0.75rem',
                    }}
                  >
                    <strong>{obs.date}</strong> — {obs.teacherId?.name || 'Teacher'}
                    <p style={{ marginTop: '0.25rem' }}>{obs.feedback}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <h2>School Announcements</h2>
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

export default ParentDashboard;

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';
import {
  AreaSummaryCards,
  DevelopmentalBarChart,
  EducationalDisclaimer,
} from '../../components/AnalyticsCharts';
import { ErrorAlert, LoadingState } from '../../components/StatusMessage';
import api from '../../services/api';

function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [ovRes, annRes] = await Promise.all([
          api.get('/analytics/overview'),
          api.get('/announcements'),
        ]);
        setOverview(ovRes.data.overview);
        setAnnouncements((annRes.data.announcements || []).slice(0, 3));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load preschool overview.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="page-header">
        <h1>Preschool Overview</h1>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Link className="btn btn-primary" to="/admin/students">Manage Students</Link>
          <Link className="btn btn-secondary" to="/admin/announcements">Announcements</Link>
        </div>
      </div>

      <ErrorAlert message={error} />

      {loading ? (
        <LoadingState message="Loading preschool analytics..." />
      ) : (
        overview && (
          <>
            <section className="stat-grid">
              <StatCard label="Active Students" value={overview.counts.students} />
              <StatCard label="Active Teachers" value={overview.counts.teachers} />
              <StatCard label="Classes" value={overview.counts.classes} />
              <StatCard
                label="Attendance Rate"
                value={
                  overview.counts.attendanceRate !== null
                    ? `${overview.counts.attendanceRate}%`
                    : 'No records'
                }
              />
              <StatCard label="Activity Sessions" value={overview.counts.activitySessions} />
              <StatCard label="Observations" value={overview.counts.observations} />
            </section>

            <EducationalDisclaimer text={overview.disclaimer} />

            <AreaSummaryCards areaSummary={overview.areaSummary} />
            <DevelopmentalBarChart areaSummary={overview.areaSummary} />
          </>
        )
      )}

      <section className="card">
        <h2>Recent Announcements</h2>
        {announcements.length === 0 ? (
          <p style={{ color: 'var(--color-muted)', marginTop: '0.5rem' }}>
            No announcements published yet.
          </p>
        ) : (
          <ul style={{ marginTop: '0.75rem', paddingLeft: '1.25rem' }}>
            {announcements.map((a) => (
              <li key={a._id} style={{ marginBottom: '0.4rem' }}>
                <strong>{a.title}</strong> ({a.targetAudience}) — {a.message}
              </li>
            ))}
          </ul>
        )}
      </section>
    </DashboardLayout>
  );
}

export default AdminDashboard;

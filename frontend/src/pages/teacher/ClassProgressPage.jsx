import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import {
  ActivityCategoryChart,
  AreaSummaryCards,
  DevelopmentalBarChart,
  EducationalDisclaimer,
  ProgressTrendChart,
} from '../../components/AnalyticsCharts';
import { EmptyState, ErrorAlert, LoadingState } from '../../components/StatusMessage';
import StatCard from '../../components/StatCard';
import api from '../../services/api';

function ClassProgressPage() {
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStudents = async () => {
      try {
        const res = await api.get('/students?status=active');
        const list = res.data.students || [];
        setStudents(list);
        if (list.length > 0) {
          setSelectedStudentId(list[0]._id);
        } else {
          setLoading(false);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load students.');
        setLoading(false);
      }
    };
    loadStudents();
  }, []);

  useEffect(() => {
    if (!selectedStudentId) return;
    const loadAnalytics = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/analytics/student/${selectedStudentId}`);
        setAnalytics(res.data.analytics);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load student analytics.');
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, [selectedStudentId]);

  return (
    <DashboardLayout title="Student Progress Analytics">
      <div className="page-header">
        <h1>Child Development Analytics</h1>
      </div>

      <ErrorAlert message={error} />

      <section className="card">
        <div className="form-group" style={{ maxWidth: 360 }}>
          <label htmlFor="prog-student">Select Student</label>
          <select
            id="prog-student"
            className="select"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
          >
            {students.map((s) => (
              <option key={s._id} value={s._id}>
                {s.firstName} {s.lastName} — {s.classId?.name || 'Unassigned'}
              </option>
            ))}
          </select>
        </div>
      </section>

      {loading ? (
        <LoadingState message="Computing developmental insights..." />
      ) : !analytics ? (
        <EmptyState message="No student selected or no data available." />
      ) : (
        <>
          <EducationalDisclaimer text={analytics.disclaimer} />

          <section className="stat-grid">
            <StatCard label="Total Observations" value={analytics.totalObservations} />
            <StatCard
              label="Activity Sessions Joined"
              value={analytics.activityParticipation?.totalSessions || 0}
            />
          </section>

          <AreaSummaryCards areaSummary={analytics.areaSummary} />

          <div className="form-grid">
            <DevelopmentalBarChart areaSummary={analytics.areaSummary} />
            <ProgressTrendChart progressTrend={analytics.progressTrend} />
          </div>

          <ActivityCategoryChart byCategory={analytics.activityParticipation?.byCategory} />
        </>
      )}
    </DashboardLayout>
  );
}

export default ClassProgressPage;

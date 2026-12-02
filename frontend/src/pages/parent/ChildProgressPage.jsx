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
import api from '../../services/api';

function ChildProgressPage() {
  const [children, setChildren] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadChildren = async () => {
      try {
        const res = await api.get('/students');
        const list = res.data.students || [];
        setChildren(list);
        if (list.length > 0) {
          setSelectedId(list[0]._id);
        } else {
          setLoading(false);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load children.');
        setLoading(false);
      }
    };
    loadChildren();
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    const loadAnalytics = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/analytics/student/${selectedId}`);
        setAnalytics(res.data.analytics);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load developmental progress.');
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, [selectedId]);

  return (
    <DashboardLayout title="Development Progress">
      <div className="page-header">
        <h1>Developmental Progress &amp; Trends</h1>
      </div>

      <ErrorAlert message={error} />

      {children.length > 1 && (
        <section className="card">
          <div className="form-group" style={{ maxWidth: 320 }}>
            <label htmlFor="prog-child">Select Child</label>
            <select
              id="prog-child"
              className="select"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              {children.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.firstName} {c.lastName}
                </option>
              ))}
            </select>
          </div>
        </section>
      )}

      {loading ? (
        <LoadingState message="Loading developmental charts..." />
      ) : !analytics ? (
        <EmptyState message="No progress data available yet." />
      ) : (
        <>
          <EducationalDisclaimer text={analytics.disclaimer} />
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

export default ChildProgressPage;

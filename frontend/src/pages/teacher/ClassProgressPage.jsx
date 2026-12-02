import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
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
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [classAnalytics, setClassAnalytics] = useState(null);

  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [analytics, setAnalytics] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadClasses = async () => {
      try {
        const res = await api.get('/classes');
        const list = res.data.classes || [];
        setClasses(list);
        if (list.length > 0) {
          setSelectedClassId(list[0]._id);
        } else {
          setLoading(false);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load classes.');
        setLoading(false);
      }
    };
    loadClasses();
  }, []);

  useEffect(() => {
    if (!selectedClassId) return;
    const loadClassData = async () => {
      setLoading(true);
      setError('');
      try {
        const [clsAnaRes, stuRes] = await Promise.all([
          api.get(`/analytics/class/${selectedClassId}`),
          api.get(`/students?classId=${selectedClassId}&status=active`),
        ]);
        setClassAnalytics(clsAnaRes.data.analytics);
        const stuList = stuRes.data.students || [];
        setStudents(stuList);
        setSelectedStudentId(stuList[0]?._id || '');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load class overview.');
      } finally {
        setLoading(false);
      }
    };
    loadClassData();
  }, [selectedClassId]);

  useEffect(() => {
    if (!selectedStudentId) {
      setAnalytics(null);
      return;
    }
    const loadStudentAnalytics = async () => {
      try {
        const res = await api.get(`/analytics/student/${selectedStudentId}`);
        setAnalytics(res.data.analytics);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load student analytics.');
      }
    };
    loadStudentAnalytics();
  }, [selectedStudentId]);

  const studentOverview = classAnalytics?.studentOverview || [];
  const chartedStudents = studentOverview.filter((s) => s.overallAverage !== null);

  return (
    <DashboardLayout title="Class & Student Progress Analytics">
      <div className="page-header">
        <h1>Class Overview &amp; Student Support</h1>
      </div>

      <ErrorAlert message={error} />

      <section className="card">
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="prog-class">Select Class</label>
            <select
              id="prog-class"
              className="select"
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
            >
              {classes.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.ageGroup})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="prog-student">Inspect Individual Student</label>
            <select
              id="prog-student"
              className="select"
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
            >
              {students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.firstName} {s.lastName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {loading ? (
        <LoadingState message="Computing class developmental insights..." />
      ) : !classAnalytics ? (
        <EmptyState message="No class data available." />
      ) : (
        <>
          <EducationalDisclaimer text={classAnalytics.disclaimer} />

          <section className="card">
            <h2>All Students in Class — Developmental Overview</h2>
            <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
              Amber bars highlight students with an overall average below 2.5 or any developmental
              area needing extra classroom support.
            </p>

            {chartedStudents.length === 0 ? (
              <p className="empty-state">No observations logged for this class yet.</p>
            ) : (
              <div style={{ width: '100%', height: 290, marginTop: '0.75rem' }}>
                <ResponsiveContainer>
                  <BarChart data={chartedStudents} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 4]} ticks={[1, 2, 3, 4]} />
                    <Tooltip />
                    <ReferenceLine y={2.5} stroke="#e89b3c" strokeDasharray="4 4" />
                    <Bar dataKey="overallAverage" name="Overall Avg (1–4)" radius={[6, 6, 0, 0]}>
                      {chartedStudents.map((entry) => (
                        <Cell
                          key={entry.studentId}
                          fill={entry.needsSupport ? '#e89b3c' : '#2f7d6b'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {studentOverview.length > 0 && (
              <div className="table-wrap" style={{ marginTop: '1rem' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Observations</th>
                      <th>Overall Avg</th>
                      <th>Focus Areas (≤ 2.5)</th>
                      <th>Support Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentOverview.map((stu) => (
                      <tr key={stu.studentId}>
                        <td>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            style={{ padding: '0.25rem 0.6rem' }}
                            onClick={() => setSelectedStudentId(stu.studentId)}
                          >
                            {stu.name}
                          </button>
                        </td>
                        <td>{stu.observationCount}</td>
                        <td>
                          {stu.overallAverage !== null ? `${stu.overallAverage} / 4` : 'Not yet observed'}
                        </td>
                        <td>
                          {stu.focusAreas.length > 0
                            ? stu.focusAreas.map((f) => `${f.area} (${f.averageLevel})`).join(', ')
                            : stu.overallAverage !== null
                              ? 'None'
                              : '—'}
                        </td>
                        <td>
                          {stu.overallAverage === null ? (
                            <span className="badge badge-info">Awaiting Observations</span>
                          ) : stu.needsSupport ? (
                            <span className="badge badge-warning">Focus Support</span>
                          ) : (
                            <span className="badge badge-success">Growing Well</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {analytics && (
            <>
              <div className="page-header">
                <h2>
                  Individual Breakdown:{' '}
                  {students.find((s) => s._id === selectedStudentId)?.firstName}{' '}
                  {students.find((s) => s._id === selectedStudentId)?.lastName}
                </h2>
              </div>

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
        </>
      )}
    </DashboardLayout>
  );
}

export default ClassProgressPage;

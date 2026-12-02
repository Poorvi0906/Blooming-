import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';
import { EmptyState, ErrorAlert, LoadingState } from '../../components/StatusMessage';
import api from '../../services/api';

function ChildAttendancePage() {
  const [children, setChildren] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState([]);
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
    const loadAttendance = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/attendance/student/${selectedId}`);
        setSummary(res.data.summary);
        setHistory(res.data.history || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load attendance history.');
      } finally {
        setLoading(false);
      }
    };
    loadAttendance();
  }, [selectedId]);

  return (
    <DashboardLayout title="Child Attendance">
      <div className="page-header">
        <h1>Attendance History</h1>
      </div>

      <ErrorAlert message={error} />

      {children.length > 1 && (
        <section className="card">
          <div className="form-group" style={{ maxWidth: 320 }}>
            <label htmlFor="att-child">Select Child</label>
            <select
              id="att-child"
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
        <LoadingState message="Loading attendance records..." />
      ) : (
        <>
          {summary && (
            <section className="stat-grid">
              <StatCard
                label="Attendance Rate"
                value={summary.attendanceRate !== null ? `${summary.attendanceRate}%` : '—'}
              />
              <StatCard label="Present" value={summary.present} />
              <StatCard label="Late" value={summary.late} />
              <StatCard label="Absent" value={summary.absent} />
            </section>
          )}

          {history.length === 0 ? (
            <EmptyState message="No attendance records found yet." />
          ) : (
            <section className="card table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.date}>
                      <td>{h.date}</td>
                      <td>
                        <span
                          className={`badge ${
                            h.status === 'present'
                              ? 'badge-success'
                              : h.status === 'late'
                                ? 'badge-warning'
                                : 'badge-info'
                          }`}
                        >
                          {h.status}
                        </span>
                      </td>
                      <td>{h.note || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </>
      )}
    </DashboardLayout>
  );
}

export default ChildAttendancePage;

import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { EmptyState, ErrorAlert, LoadingState } from '../../components/StatusMessage';
import api from '../../services/api';

function ChildActivitiesPage() {
  const [children, setChildren] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [sessions, setSessions] = useState([]);
  const [observations, setObservations] = useState([]);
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
    const loadFeed = async () => {
      setLoading(true);
      try {
        const [sesRes, obsRes] = await Promise.all([
          api.get(`/activity-sessions/student/${selectedId}`),
          api.get(`/observations?studentId=${selectedId}`),
        ]);
        setSessions(sesRes.data.sessions || []);
        setObservations(obsRes.data.observations || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load activities and feedback.');
      } finally {
        setLoading(false);
      }
    };
    loadFeed();
  }, [selectedId]);

  return (
    <DashboardLayout title="Activities & Teacher Feedback">
      <div className="page-header">
        <h1>Classroom Activities &amp; Feedback</h1>
      </div>

      <ErrorAlert message={error} />

      {children.length > 1 && (
        <section className="card">
          <div className="form-group" style={{ maxWidth: 320 }}>
            <label htmlFor="act-child">Select Child</label>
            <select
              id="act-child"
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
        <LoadingState message="Loading classroom activities and feedback..." />
      ) : (
        <>
          <section className="card">
            <h2>Classroom Activities Participated</h2>
            {sessions.length === 0 ? (
              <EmptyState message="No classroom activity sessions recorded yet." />
            ) : (
              <div className="table-wrap" style={{ marginTop: '0.75rem' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Activity</th>
                      <th>Category</th>
                      <th>Developmental Areas</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map((s) => (
                      <tr key={s._id}>
                        <td>{s.date}</td>
                        <td><strong>{s.activityId?.title}</strong></td>
                        <td>{s.activityId?.category}</td>
                        <td>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                            {(s.activityId?.developmentalAreas || []).map((area) => (
                              <span key={area} className="badge badge-info">
                                {area}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td>{s.notes || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="card">
            <h2>Teacher Observations &amp; Feedback</h2>
            {observations.length === 0 ? (
              <EmptyState message="No teacher feedback recorded yet." />
            ) : (
              <div className="table-wrap" style={{ marginTop: '0.75rem' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Teacher</th>
                      <th>Areas Observed</th>
                      <th>Feedback</th>
                    </tr>
                  </thead>
                  <tbody>
                    {observations.map((o) => (
                      <tr key={o._id}>
                        <td>{o.date}</td>
                        <td>{o.teacherId?.name || 'Teacher'}</td>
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </DashboardLayout>
  );
}

export default ChildActivitiesPage;

import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { EmptyState, ErrorAlert, LoadingState } from '../../components/StatusMessage';
import api from '../../services/api';

function ParentNotesPage() {
  const [students, setStudents] = useState([]);
  const [studentFilter, setStudentFilter] = useState('');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStudents = async () => {
      try {
        const res = await api.get('/students?status=active');
        setStudents(res.data.students || []);
      } catch {
        setStudents([]);
      }
    };
    loadStudents();
  }, []);

  useEffect(() => {
    const loadNotes = async () => {
      setLoading(true);
      setError('');
      try {
        const query = studentFilter ? `?studentId=${studentFilter}` : '';
        const res = await api.get(`/parent-feedback${query}`);
        setEntries(res.data.entries || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load parent notes.');
      } finally {
        setLoading(false);
      }
    };
    loadNotes();
  }, [studentFilter]);

  return (
    <DashboardLayout title="Parent Daily Notes">
      <div className="page-header">
        <h1>Parent Daily Behaviour &amp; Feedback</h1>
      </div>

      <ErrorAlert message={error} />

      <section className="card">
        <div className="form-group" style={{ maxWidth: 320 }}>
          <label htmlFor="pn-filter">Filter by Student</label>
          <select
            id="pn-filter"
            className="select"
            value={studentFilter}
            onChange={(e) => setStudentFilter(e.target.value)}
          >
            <option value="">All Assigned Students</option>
            {students.map((s) => (
              <option key={s._id} value={s._id}>
                {s.firstName} {s.lastName}
              </option>
            ))}
          </select>
        </div>
      </section>

      {loading ? (
        <LoadingState message="Loading parent feedback..." />
      ) : entries.length === 0 ? (
        <EmptyState message="No parent daily behaviour notes submitted yet." />
      ) : (
        <section className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Student</th>
                <th>Parent</th>
                <th>Mood</th>
                <th>Home Behaviour / Feedback</th>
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
                  <td>{e.parentId?.name || 'Parent'}</td>
                  <td>
                    <span className="badge badge-info">{e.mood}</span>
                  </td>
                  <td>{e.feedback}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </DashboardLayout>
  );
}

export default ParentNotesPage;

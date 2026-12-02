import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '../../components/StatusMessage';
import api from '../../services/api';

function AttendancePage() {
  const today = new Date().toISOString().slice(0, 10);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [date, setDate] = useState(today);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const loadClasses = async () => {
      try {
        const res = await api.get('/classes');
        const list = res.data.classes || [];
        setClasses(list);
        if (list.length > 0) {
          setSelectedClass(list[0]._id);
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
    if (!selectedClass || !date) return;

    const loadSheet = async () => {
      setLoading(true);
      setError('');
      setSuccess('');
      try {
        const [stuRes, attRes] = await Promise.all([
          api.get(`/students?classId=${selectedClass}&status=active`),
          api.get(`/attendance?classId=${selectedClass}&date=${date}`),
        ]);

        const students = stuRes.data.students || [];
        const existingRecords = attRes.data.attendance?.records || [];
        const existingMap = new Map(
          existingRecords.map((r) => [(r.studentId?._id || r.studentId).toString(), r])
        );

        setRows(
          students.map((s) => {
            const existing = existingMap.get(s._id);
            return {
              studentId: s._id,
              name: `${s.firstName} ${s.lastName}`,
              admissionNumber: s.admissionNumber,
              status: existing?.status || 'present',
              note: existing?.note || '',
            };
          })
        );
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load attendance sheet.');
      } finally {
        setLoading(false);
      }
    };

    loadSheet();
  }, [selectedClass, date]);

  const updateRow = (studentId, field, value) => {
    setRows((prev) =>
      prev.map((row) => (row.studentId === studentId ? { ...row, [field]: value } : row))
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (rows.length === 0) return;

    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await api.post('/attendance', {
        classId: selectedClass,
        date,
        records: rows.map(({ studentId, status, note }) => ({ studentId, status, note })),
      });
      setSuccess(`Attendance saved for ${date}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save attendance.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Daily Attendance">
      <div className="page-header">
        <h1>Mark Daily Attendance</h1>
      </div>

      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <section className="card">
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="att-class">Class</label>
            <select
              id="att-class"
              className="select"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
            >
              {classes.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.ageGroup})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="att-date">Date</label>
            <input
              id="att-date"
              className="input"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>
      </section>

      {loading ? (
        <LoadingState message="Loading class roster..." />
      ) : rows.length === 0 ? (
        <EmptyState message="No active students found in this class." />
      ) : (
        <form className="card form-stack" onSubmit={handleSave}>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Admission No.</th>
                  <th>Student</th>
                  <th>Status</th>
                  <th>Note (Optional)</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.studentId}>
                    <td>{r.admissionNumber}</td>
                    <td><strong>{r.name}</strong></td>
                    <td>
                      <select
                        className="select"
                        value={r.status}
                        onChange={(e) => updateRow(r.studentId, 'status', e.target.value)}
                      >
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                        <option value="late">Late</option>
                      </select>
                    </td>
                    <td>
                      <input
                        className="input"
                        value={r.note}
                        onChange={(e) => updateRow(r.studentId, 'note', e.target.value)}
                        placeholder="Optional note..."
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}

export default AttendancePage;

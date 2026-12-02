import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';

function TeacherDashboard() {
  return (
    <DashboardLayout title="Teacher Dashboard">
      <div className="page-header">
        <h1>Classroom Overview</h1>
      </div>

      <section className="stat-grid">
        <StatCard label="Assigned Classes" value="—" subtitle="Connected in Phase 5 & 8" />
        <StatCard label="Today's Attendance" value="—" subtitle="Connected in Phase 6" />
        <StatCard label="Activity Sessions" value="—" subtitle="Connected in Phase 6" />
        <StatCard label="Observations Logged" value="—" subtitle="Connected in Phase 7" />
      </section>

      <section className="card">
        <h2>Teacher Workflow</h2>
        <p>Activity → Observation → Analysis → Progress</p>
      </section>
    </DashboardLayout>
  );
}

export default TeacherDashboard;

import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';

function ParentDashboard() {
  return (
    <DashboardLayout title="Parent Dashboard">
      <div className="page-header">
        <h1>Child Learning Journey</h1>
      </div>

      <section className="stat-grid">
        <StatCard label="Attendance Rate" value="—" subtitle="Connected in Phase 6 & 8" />
        <StatCard label="Activities Joined" value="—" subtitle="Connected in Phase 6 & 8" />
        <StatCard label="Teacher Observations" value="—" subtitle="Connected in Phase 7 & 8" />
      </section>

      <section className="card">
        <h2>Developmental Insights</h2>
        <p>
          Your child&apos;s developmental charts, attendance history, classroom activities, and
          teacher feedback will appear here once backend APIs are connected.
        </p>
      </section>
    </DashboardLayout>
  );
}

export default ParentDashboard;

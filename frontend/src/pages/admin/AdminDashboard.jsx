import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';

function AdminDashboard() {
  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="page-header">
        <h1>Preschool Overview</h1>
      </div>

      <section className="stat-grid">
        <StatCard label="Students" value="—" subtitle="Connected in Phase 5 & 8" />
        <StatCard label="Teachers" value="—" subtitle="Connected in Phase 5 & 8" />
        <StatCard label="Classes" value="—" subtitle="Connected in Phase 5 & 8" />
        <StatCard label="Observations" value="—" subtitle="Connected in Phase 7 & 8" />
      </section>

      <section className="card">
        <h2>Admin Modules</h2>
        <p>
          Student, Teacher, Class, Activity Catalogue, Preschool Analytics, and Announcements
          modules will be connected to live APIs in Phases 5–8.
        </p>
      </section>
    </DashboardLayout>
  );
}

export default AdminDashboard;

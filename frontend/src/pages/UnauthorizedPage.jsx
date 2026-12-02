import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleHomePath } from '../components/ProtectedRoute';

function UnauthorizedPage() {
  const { user } = useAuth();

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <span className="badge badge-warning">403 — Access Restricted</span>
        <h1>Unauthorized Access</h1>
        <p>You do not have permission to view this page.</p>
        <Link className="btn btn-primary" to={user ? getRoleHomePath(user.role) : '/login'}>
          Return to My Portal
        </Link>
      </section>
    </main>
  );
}

export default UnauthorizedPage;

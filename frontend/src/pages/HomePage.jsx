import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getRoleHomePath } from '../components/ProtectedRoute';

function HomePage() {
  const { user } = useAuth();
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const checkHealth = async () => {
      try {
        const response = await api.get('/health');
        if (isMounted) {
          setHealth(response.data);
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Backend API is not reachable yet.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    checkHealth();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="home-shell">
      <section className="hero-card">
        <span className="brand-badge">Preschool Management &amp; Child Development Analytics</span>
        <h1 className="hero-title">Bloomingಬಾಲ್ಯ</h1>
        <p className="hero-tagline">Every Child. Every Milestone. Every Bloom.</p>
        <p>
          Connecting Admins, Teachers, and Parents to transform everyday classroom experiences
          into meaningful educational development insights.
        </p>

        <div className="workflow-strip" aria-label="Core Workflow">
          <div className="workflow-step">1. Activity</div>
          <div className="workflow-step">2. Observation</div>
          <div className="workflow-step">3. Analysis</div>
          <div className="workflow-step">4. Progress</div>
        </div>

        <div>
          <Link className="btn btn-primary" to={user ? getRoleHomePath(user.role) : '/login'}>
            {user ? 'Go to My Dashboard' : 'Sign In to Portal'}
          </Link>
        </div>

        {loading && <p>Checking backend API status...</p>}

        {!loading && health && (
          <div className="status-box status-ok" role="status">
            <strong>Backend Connected:</strong> {health.project} ({health.environment}) — Database:{' '}
            {health.databaseStatus}
          </div>
        )}

        {!loading && error && (
          <div className="status-box status-error" role="alert">
            <strong>Backend Status:</strong> {error}
          </div>
        )}
      </section>
    </main>
  );
}

export default HomePage;

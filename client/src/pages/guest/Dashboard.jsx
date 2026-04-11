import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Briefcase, CalendarClock } from "lucide-react";
import toast from "react-hot-toast";
import { guestAPI } from "../../api/axios";
import { SkeletonDashboard } from "../../components/ui/Skeleton";

function GuestDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await guestAPI.getDashboard();
        setStats(res.data.stats);
      } catch (error) {
        toast.error("Failed to load guest overview");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) return <SkeletonDashboard />;

  return (
    <div className="page-stack">
      <section className="page-hero hero-student">
        <div className="page-hero-copy">
          <span className="page-hero-kicker">Guest workspace</span>
          <h1>Explore practice school opportunities</h1>
          <p>
            Browse approved stations and open roles without signing in. You can
            discover the ecosystem, then create an account when you are ready to
            apply.
          </p>
          <div className="hero-chip-row">
            <span className="hero-chip">Read-only access</span>
            <span className="hero-chip">No application actions</span>
            <span className="hero-chip">Live station insights</span>
          </div>
        </div>

        <div className="hero-panel">
          <span className="hero-panel-label">Guest summary</span>
          <h3>Everything you need to evaluate opportunities quickly.</h3>
          <ul className="hero-list">
            <li>Review approved stations and active opportunities.</li>
            <li>Check deadlines, minimum CGPA, and duration details.</li>
            <li>Sign in later to apply and track progress.</li>
          </ul>
        </div>
      </section>

      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <Building2 size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats?.totalStations ?? 0}</div>
            <div className="stat-label">Approved Stations</div>
          </div>
        </div>

        <div className="stat-card stat-card-info">
          <div className="stat-icon">
            <Briefcase size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats?.totalOpportunities ?? 0}</div>
            <div className="stat-label">Total Opportunities</div>
          </div>
        </div>

        <div className="stat-card stat-card-accent">
          <div className="stat-icon">
            <CalendarClock size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats?.openOpportunities ?? 0}</div>
            <div className="stat-label">Open Right Now</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Quick Links</h3>
        <div className="action-cluster mt-md">
          <Link to="/guest/stations" className="btn btn-primary">
            Browse Stations
          </Link>
          <Link to="/guest/opportunities" className="btn btn-secondary">
            View Opportunities
          </Link>
        </div>
      </div>
    </div>
  );
}

export default GuestDashboard;

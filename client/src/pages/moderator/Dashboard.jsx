import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, GraduationCap, ShieldAlert, Users } from "lucide-react";
import toast from "react-hot-toast";
import { moderatorAPI } from "../../api/axios";
import { SkeletonDashboard } from "../../components/ui/Skeleton";

function ModeratorDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await moderatorAPI.getDashboard();
        setStats(res.data.stats);
      } catch (error) {
        toast.error("Failed to load moderator dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) return <SkeletonDashboard />;

  return (
    <div className="page-stack">
      <section className="page-hero hero-admin">
        <div className="page-hero-copy">
          <span className="page-hero-kicker">Moderator command</span>
          <h1>Moderator Dashboard</h1>
          <p>
            Review stations, faculty, and students in read-only mode and report
            operational violations to admins.
          </p>
        </div>

        <div className="hero-panel">
          <span className="hero-panel-label">Scope</span>
          <h3>Read-only oversight with direct admin reporting.</h3>
          <ul className="hero-list">
            <li>No create, edit, or delete actions on core records.</li>
            <li>Track suspicious or policy-breaking behavior.</li>
            <li>Submit reports with evidence and references.</li>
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
            <div className="stat-label">Stations</div>
          </div>
        </div>

        <div className="stat-card stat-card-info">
          <div className="stat-icon">
            <Users size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats?.totalFaculty ?? 0}</div>
            <div className="stat-label">Faculty</div>
          </div>
        </div>

        <div className="stat-card stat-card-accent">
          <div className="stat-icon">
            <GraduationCap size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats?.totalStudents ?? 0}</div>
            <div className="stat-label">Students</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <ShieldAlert size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats?.pendingReports ?? 0}</div>
            <div className="stat-label">Pending Reports</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Quick Links</h3>
        <div className="action-cluster mt-md">
          <Link to="/moderator/stations" className="btn btn-secondary">
            Stations
          </Link>
          <Link to="/moderator/faculty" className="btn btn-secondary">
            Faculty
          </Link>
          <Link to="/moderator/students" className="btn btn-secondary">
            Students
          </Link>
          <Link to="/moderator/reports" className="btn btn-primary">
            Report to Admin
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ModeratorDashboard;

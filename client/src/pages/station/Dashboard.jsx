import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { stationAPI } from '../../api/axios';
import { Briefcase, FileText, Users, CheckCircle, ArrowUpRight, Radar } from 'lucide-react';
import toast from 'react-hot-toast';
import { SkeletonDashboard } from '../../components/ui/Skeleton';
import AnimatedNumber from '../../components/ui/AnimatedNumber';

function StationDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchDashboard(); }, []);

    const fetchDashboard = async () => {
        try {
            const res = await stationAPI.getDashboard();
            setData(res.data);
        } catch (error) {
            toast.error('Failed to load dashboard');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <SkeletonDashboard />;
    const { station, stats } = data || {};

    return (
        <div className="page-stack">
            <section className="page-hero hero-station">
                <div className="page-hero-copy">
                    <span className="page-hero-kicker">Station operations</span>
                    <h1>Station Dashboard</h1>
                    <p>Welcome, {station?.name}. Keep hiring demand, applications, and student progress visible in one focused workspace.</p>

                    <div className="hero-chip-row">
                        <span className="hero-chip">Open roles: {stats?.activeOpportunities || 0}</span>
                        <span className="hero-chip">Pending applications: {stats?.pendingApplications || 0}</span>
                        <span className="hero-chip">Active students: {stats?.activeStudents || 0}</span>
                    </div>

                    <div className="page-hero-actions">
                        <Link to="/station/opportunities" className="btn btn-primary">
                            Manage opportunities
                            <ArrowUpRight size={16} />
                        </Link>
                        <Link to="/station/applications" className="btn btn-secondary">Review applications</Link>
                    </div>
                </div>

                <div className="hero-panel">
                    <span className="hero-panel-label">Demand signal</span>
                    <h3>Move on promising applicants while your openings are still fresh.</h3>
                    <div className="hero-panel-metric">
                        <Radar size={16} />
                        <span>{stats?.pendingApplications || 0} applications are waiting for the next decision</span>
                    </div>
                    <ul className="hero-list">
                        <li>Refresh role copy and slot counts where needed.</li>
                        <li>Shortlist high-signal applications quickly.</li>
                        <li>Track current student completions and handoffs.</li>
                    </ul>
                </div>
            </section>

            <div className="dashboard-grid">
                <div className="stat-card stat-card-dark"><div className="stat-icon"><Briefcase size={24} /></div><div className="stat-content"><div className="stat-value"><AnimatedNumber value={stats?.activeOpportunities || 0} /></div><div className="stat-label">Active Opportunities</div></div></div>
                <div className="stat-card stat-card-info"><div className="stat-icon"><FileText size={24} /></div><div className="stat-content"><div className="stat-value"><AnimatedNumber value={stats?.pendingApplications || 0} /></div><div className="stat-label">Pending Applications</div></div></div>
                <div className="stat-card"><div className="stat-icon"><Users size={24} /></div><div className="stat-content"><div className="stat-value"><AnimatedNumber value={stats?.activeStudents || 0} /></div><div className="stat-label">Active Students</div></div></div>
                <div className="stat-card stat-card-accent"><div className="stat-icon"><CheckCircle size={24} /></div><div className="stat-content"><div className="stat-value"><AnimatedNumber value={stats?.completedStudents || 0} /></div><div className="stat-label">Completed</div></div></div>
            </div>
            <div className="card mt-lg">
                <h3>Quick Actions</h3>
                <div className="action-cluster mt-md">
                    <Link to="/station/opportunities" className="btn btn-primary">Manage Opportunities</Link>
                    <Link to="/station/applications" className="btn btn-secondary">View Applications</Link>
                    <Link to="/station/students" className="btn btn-secondary">View Students</Link>
                </div>
            </div>
        </div>
    );
}

export default StationDashboard;

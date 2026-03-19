import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../api/axios';
import { Users, Building2, GraduationCap, CalendarCheck, AlertTriangle, Activity, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { SkeletonDashboard } from '../../components/ui/Skeleton';
import AnimatedNumber from '../../components/ui/AnimatedNumber';
import toast from 'react-hot-toast';

function AdminDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchDashboard(); }, []);

    const fetchDashboard = async () => {
        try {
            const res = await adminAPI.getDashboard();
            setData(res.data);
        } catch (error) {
            toast.error('Failed to load dashboard');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <SkeletonDashboard />;
    const { stats, recentActivities } = data || {};

    return (
        <div className="page-stack">
            <section className="page-hero hero-admin">
                <div className="page-hero-copy">
                    <span className="page-hero-kicker">Admin command</span>
                    <h1>Admin Dashboard</h1>
                    <p>See the entire PS pipeline at once, from station approvals to timeline health and allocation pressure points.</p>

                    <div className="hero-chip-row">
                        <span className="hero-chip">Students: {stats?.totalStudents || 0}</span>
                        <span className="hero-chip">Pending approvals: {stats?.pendingStations || 0}</span>
                        <span className="hero-chip">Active timelines: {stats?.activeTimelines || 0}</span>
                    </div>

                    <div className="page-hero-actions">
                        <Link to="/admin/timelines" className="btn btn-primary">
                            Manage timelines
                            <ArrowUpRight size={16} />
                        </Link>
                        <Link to="/admin/stations" className="btn btn-secondary">Review stations</Link>
                    </div>
                </div>

                <div className="hero-panel">
                    <span className="hero-panel-label">Operations signal</span>
                    <h3>Stay ahead of bottlenecks before allocation runs begin.</h3>
                    <div className="hero-panel-metric">
                        <ShieldCheck size={16} />
                        <span>{stats?.activeAllocations || 0} active allocations are currently in motion</span>
                    </div>
                    <ul className="hero-list">
                        <li>Validate station approvals before publishing updates.</li>
                        <li>Keep academic timelines aligned with downstream actions.</li>
                        <li>Review recent activity for operational anomalies.</li>
                    </ul>
                </div>
            </section>

            <div className="dashboard-grid">
                <div className="stat-card stat-card-dark"><div className="stat-icon"><GraduationCap size={24} /></div><div className="stat-content"><div className="stat-value"><AnimatedNumber value={stats?.totalStudents || 0} /></div><div className="stat-label">Total Students</div></div></div>
                <div className="stat-card stat-card-info"><div className="stat-icon"><Users size={24} /></div><div className="stat-content"><div className="stat-value"><AnimatedNumber value={stats?.totalFaculty || 0} /></div><div className="stat-label">Total Faculty</div></div></div>
                <div className="stat-card"><div className="stat-icon"><Building2 size={24} /></div><div className="stat-content"><div className="stat-value"><AnimatedNumber value={stats?.totalStations || 0} /></div><div className="stat-label">Approved Stations</div></div></div>
                <div className="stat-card stat-card-accent"><div className="stat-icon"><CalendarCheck size={24} /></div><div className="stat-content"><div className="stat-value"><AnimatedNumber value={stats?.activeAllocations || 0} /></div><div className="stat-label">Active Allocations</div></div></div>
                <div className="stat-card"><div className="stat-icon"><AlertTriangle size={24} /></div><div className="stat-content"><div className="stat-value"><AnimatedNumber value={stats?.pendingStations || 0} /></div><div className="stat-label">Pending Approvals</div></div></div>
                <div className="stat-card stat-card-info"><div className="stat-icon"><Activity size={24} /></div><div className="stat-content"><div className="stat-value"><AnimatedNumber value={stats?.activeTimelines || 0} /></div><div className="stat-label">Active Timelines</div></div></div>
            </div>

            <div className="card mt-lg">
                <h3>Quick Actions</h3>
                <div className="action-cluster mt-md">
                    <Link to="/admin/timelines" className="btn btn-primary">Manage Timelines</Link>
                    <Link to="/admin/stations" className="btn btn-secondary">Review Stations</Link>
                    <Link to="/admin/allocations" className="btn btn-secondary">Run Allocation</Link>
                    <Link to="/admin/reports" className="btn btn-secondary">Generate Reports</Link>
                </div>
            </div>

            <div className="dashboard-section mt-lg">
                <h3 className="section-title">Recent Activity</h3>
                {recentActivities?.length > 0 ? (
                    <div className="task-list mt-md">
                        {recentActivities.slice(0, 6).map(log => (
                            <div key={log.id} className="task-row">
                                <div className="task-row-icon"><Activity size={16} /></div>
                                <div className="task-row-time">
                                    <span>Activity</span>
                                    <small>{new Date(log.timestamp).toLocaleDateString()}</small>
                                </div>
                                <div className="task-row-content">
                                    <strong>{log.user?.email || 'System'}</strong>
                                    <div className="task-row-meta">
                                        <span>{log.action}</span>
                                        <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                </div>
                                <div className="task-row-progress">
                                    <span>100% logged</span>
                                    <div className="progress-track"><div className="progress-fill" style={{ width: '100%' }} /></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : <div className="card mt-md"><div className="empty-state"><p>No recent activity</p></div></div>}
            </div>
        </div>
    );
}

export default AdminDashboard;

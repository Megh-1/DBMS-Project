import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { facultyAPI } from '../../api/axios';
import { Building2, Users, ClipboardCheck, FileText, ArrowUpRight, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { SkeletonDashboard } from '../../components/ui/Skeleton';
import AnimatedNumber from '../../components/ui/AnimatedNumber';

function FacultyDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchDashboard(); }, []);

    const fetchDashboard = async () => {
        try {
            const res = await facultyAPI.getDashboard();
            setData(res.data);
        } catch (error) {
            toast.error('Failed to load dashboard');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <SkeletonDashboard />;

    const { stats, recentReports } = data || {};

    return (
        <div className="page-stack">
            <section className="page-hero hero-faculty">
                <div className="page-hero-copy">
                    <span className="page-hero-kicker">Faculty oversight</span>
                    <h1>Faculty Dashboard</h1>
                    <p>Keep your assigned stations, student progress, and evaluation queue aligned from a single review surface.</p>

                    <div className="hero-chip-row">
                        <span className="hero-chip">Stations: {stats?.stationCount || 0}</span>
                        <span className="hero-chip">Active students: {stats?.activeStudents || 0}</span>
                        <span className="hero-chip">Pending evaluations: {stats?.pendingEvaluations || 0}</span>
                    </div>

                    <div className="page-hero-actions">
                        <Link to="/faculty/students" className="btn btn-primary">
                            Review students
                            <ArrowUpRight size={16} />
                        </Link>
                        <Link to="/faculty/evaluations" className="btn btn-secondary">Open evaluations</Link>
                    </div>
                </div>

                <div className="hero-panel">
                    <span className="hero-panel-label">Review lane</span>
                    <h3>Protect the quality of feedback without slowing the cycle.</h3>
                    <div className="hero-panel-metric">
                        <ShieldCheck size={16} />
                        <span>{stats?.pendingEvaluations || 0} evaluations still need faculty attention</span>
                    </div>
                    <ul className="hero-list">
                        <li>Prioritize students with new progress reports.</li>
                        <li>Keep station feedback visible across the full cohort.</li>
                        <li>Escalate blocked evaluations before deadlines compress.</li>
                    </ul>
                </div>
            </section>

            <div className="dashboard-grid">
                <div className="stat-card stat-card-dark">
                    <div className="stat-icon"><Building2 size={24} /></div>
                    <div className="stat-content"><div className="stat-value"><AnimatedNumber value={stats?.stationCount || 0} /></div><div className="stat-label">Assigned Stations</div></div>
                </div>
                <div className="stat-card stat-card-info">
                    <div className="stat-icon"><Users size={24} /></div>
                    <div className="stat-content"><div className="stat-value"><AnimatedNumber value={stats?.activeStudents || 0} /></div><div className="stat-label">Active Students</div></div>
                </div>
                <div className="stat-card stat-card-accent">
                    <div className="stat-icon"><ClipboardCheck size={24} /></div>
                    <div className="stat-content"><div className="stat-value"><AnimatedNumber value={stats?.pendingEvaluations || 0} /></div><div className="stat-label">Pending Evaluations</div></div>
                </div>
            </div>

            <div className="dashboard-section">
                <div className="section-header"><h3 className="section-title">Recent Progress Reports</h3><Link to="/faculty/students" className="btn btn-secondary btn-sm">View All Students</Link></div>
                {recentReports?.length > 0 ? (
                    <div className="task-list">
                        {recentReports.map(report => (
                            <div key={report.id} className="task-row">
                                <div className="task-row-icon"><FileText size={16} /></div>
                                <div className="task-row-time">
                                    <span>Week {report.weekNumber}</span>
                                    <small>{new Date(report.submittedAt).toLocaleDateString()}</small>
                                </div>
                                <div className="task-row-content">
                                    <strong>{report.allocation?.student?.name}</strong>
                                    <div className="task-row-meta">
                                        <span>Progress report submitted</span>
                                        <span>{report.allocation?.station?.name || 'Assigned station'}</span>
                                    </div>
                                </div>
                                <div className="task-row-progress">
                                    <span>100% submitted</span>
                                    <div className="progress-track"><div className="progress-fill" style={{ width: '100%' }} /></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : <div className="card"><div className="empty-state"><FileText size={48} /><p>No recent reports</p></div></div>}
            </div>
        </div>
    );
}

export default FacultyDashboard;

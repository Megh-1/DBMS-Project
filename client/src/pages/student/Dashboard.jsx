import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { studentAPI } from '../../api/axios';
import { Briefcase, FileText, Building2, Award, TrendingUp, Clock, ArrowUpRight, Radar } from 'lucide-react';
import { SkeletonDashboard } from '../../components/ui/Skeleton';
import AnimatedNumber from '../../components/ui/AnimatedNumber';
import toast from 'react-hot-toast';

function StudentDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const res = await studentAPI.getDashboard();
            setData(res.data);
        } catch (error) {
            toast.error('Failed to load dashboard');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <SkeletonDashboard />;
    }

    const { stats, grades } = data || {};
    const getProgress = (status) => ({
        ACTIVE: 72,
        COMPLETED: 100,
        PENDING: 42,
    }[status] || 58);
    const activeAllocations = stats?.activeAllocations?.length || 0;

    return (
        <div className="page-stack">
            <section className="page-hero hero-student">
                <div className="page-hero-copy">
                    <span className="page-hero-kicker">Student workspace</span>
                    <h1>Dashboard</h1>
                    <p>Welcome back. Your applications, live allocations, and credit progress are now arranged around what needs attention next.</p>

                    <div className="hero-chip-row">
                        <span className="hero-chip">Open opportunities: {stats?.availableOpportunities || 0}</span>
                        <span className="hero-chip">Applications sent: {stats?.applicationCount || 0}</span>
                        <span className="hero-chip">Active allocations: {activeAllocations}</span>
                    </div>

                    <div className="page-hero-actions">
                        <Link to="/student/opportunities" className="btn btn-primary">
                            Explore opportunities
                            <ArrowUpRight size={16} />
                        </Link>
                        <Link to="/student/applications" className="btn btn-secondary">Track applications</Link>
                    </div>
                </div>

                <div className="hero-panel">
                    <span className="hero-panel-label">Focus today</span>
                    <h3>Push your shortlist forward before the next review window.</h3>
                    <div className="hero-panel-metric">
                        <Radar size={16} />
                        <span>{stats?.availableOpportunities || 0} roles are still active for your profile</span>
                    </div>
                    <ul className="hero-list">
                        <li>Review top matches by station and duration.</li>
                        <li>Keep preference order aligned with your latest shortlist.</li>
                        <li>Monitor allocation status changes as they arrive.</li>
                    </ul>
                </div>
            </section>

            <div className="dashboard-grid">
                <div className="stat-card stat-card-dark">
                    <div className="stat-icon"><Briefcase size={24} /></div>
                    <div className="stat-content">
                        <div className="stat-value"><AnimatedNumber value={stats?.availableOpportunities || 0} /></div>
                        <div className="stat-label">Available Opportunities</div>
                    </div>
                </div>

                <div className="stat-card stat-card-info">
                    <div className="stat-icon">
                        <FileText size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-value"><AnimatedNumber value={stats?.applicationCount || 0} /></div>
                        <div className="stat-label">Applications Submitted</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <Building2 size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-value"><AnimatedNumber value={stats?.allocationCount || 0} /></div>
                        <div className="stat-label">Total Allocations</div>
                    </div>
                </div>

                <div className="stat-card stat-card-accent">
                    <div className="stat-icon">
                        <Award size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-value"><AnimatedNumber value={stats?.totalCreditsEarned || 0} /></div>
                        <div className="stat-label">Credits Earned</div>
                    </div>
                </div>
            </div>

            <div className="dashboard-section">
                <div className="section-header">
                    <h3 className="section-title">Current Allocations</h3>
                    <Link to="/student/allocations" className="btn btn-secondary btn-sm">View All</Link>
                </div>

                {stats?.activeAllocations?.length > 0 ? (
                    <div className="task-list">
                        {stats.activeAllocations.map(alloc => (
                            <div key={alloc.id} className="task-row">
                                <div className="task-row-icon"><Building2 size={16} /></div>
                                <div className="task-row-time">
                                    <span>{alloc.type || 'PS'}</span>
                                    <small>{alloc.station?.name}</small>
                                </div>
                                <div className="task-row-content">
                                    <strong>{alloc.opportunity?.title}</strong>
                                    <div className="task-row-meta">
                                        <span>{alloc.station?.location || alloc.station?.name}</span>
                                        <span>{alloc.status}</span>
                                    </div>
                                </div>
                                <div className="task-row-progress">
                                    <span>{getProgress(alloc.status)}% complete</span>
                                    <div className="progress-track">
                                        <div className="progress-fill" style={{ width: `${getProgress(alloc.status)}%` }} />
                                    </div>
                                </div>
                                <Link to="/student/allocations" className="btn btn-secondary btn-sm">Review</Link>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="card">
                        <div className="empty-state">
                            <Clock size={48} />
                            <p>No active allocations</p>
                            <Link to="/student/opportunities" className="btn btn-primary btn-sm mt-md">
                                Browse Opportunities
                            </Link>
                        </div>
                    </div>
                )}
            </div>

            <div className="dashboard-section">
                <div className="section-header">
                    <h3 className="section-title">Recent Grades</h3>
                    <Link to="/student/grades" className="btn btn-secondary btn-sm">View All</Link>
                </div>

                {grades?.length > 0 ? (
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Program</th>
                                    <th>Station</th>
                                    <th>Grade</th>
                                    <th>Credits</th>
                                </tr>
                            </thead>
                            <tbody>
                                {grades.slice(0, 5).map(grade => (
                                    <tr key={grade.id}>
                                        <td>{grade.allocation?.opportunity?.title}</td>
                                        <td>{grade.allocation?.station?.name}</td>
                                        <td><span className="badge badge-primary">{grade.letterGrade}</span></td>
                                        <td>{grade.creditsEarned}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="card">
                        <div className="empty-state">
                            <TrendingUp size={48} />
                            <p>No grades yet</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default StudentDashboard;

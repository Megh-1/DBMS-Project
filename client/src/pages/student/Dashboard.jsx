import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { studentAPI } from '../../api/axios';
import { Briefcase, FileText, Building2, Award, TrendingUp, Clock } from 'lucide-react';
import { SkeletonDashboard } from '../../components/ui/Skeleton';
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

    const { stats, allocations, grades } = data || {};

    return (
        <div>
            <div className="page-header">
                <h1>Dashboard</h1>
                <p>Welcome back! Here's your PS overview.</p>
            </div>

            <div className="dashboard-grid">
                <div className="stat-card">
                    <div className="stat-icon"><Briefcase size={24} /></div>
                    <div className="stat-content">
                        <div className="stat-value">{stats?.availableOpportunities || 0}</div>
                        <div className="stat-label">Available Opportunities</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'var(--gradient-secondary)' }}>
                        <FileText size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-value">{stats?.applicationCount || 0}</div>
                        <div className="stat-label">Applications Submitted</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                        <Building2 size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-value">{stats?.allocationCount || 0}</div>
                        <div className="stat-label">Total Allocations</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                        <Award size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-value">{stats?.totalCreditsEarned || 0}</div>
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
                    <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
                        {stats.activeAllocations.map(alloc => (
                            <div key={alloc.id} className="card">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                    <div>
                                        <h4>{alloc.opportunity?.title}</h4>
                                        <p className="text-muted text-sm">{alloc.station?.name}</p>
                                    </div>
                                    <span className="badge badge-success">{alloc.status}</span>
                                </div>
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

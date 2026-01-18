import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { facultyAPI } from '../../api/axios';
import { Building2, Users, ClipboardCheck, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { SkeletonDashboard } from '../../components/ui/Skeleton';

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

    if (loading) return null;

    const { stats, recentReports } = data || {};

    return (
        <div>
            <div className="page-header"><h1>Faculty Dashboard</h1><p>Monitor your assigned stations and students</p></div>

            <div className="dashboard-grid">
                <div className="stat-card">
                    <div className="stat-icon"><Building2 size={24} /></div>
                    <div className="stat-content"><div className="stat-value">{stats?.stationCount || 0}</div><div className="stat-label">Assigned Stations</div></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'var(--gradient-secondary)' }}><Users size={24} /></div>
                    <div className="stat-content"><div className="stat-value">{stats?.activeStudents || 0}</div><div className="stat-label">Active Students</div></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}><ClipboardCheck size={24} /></div>
                    <div className="stat-content"><div className="stat-value">{stats?.pendingEvaluations || 0}</div><div className="stat-label">Pending Evaluations</div></div>
                </div>
            </div>

            <div className="dashboard-section">
                <div className="section-header"><h3 className="section-title">Recent Progress Reports</h3><Link to="/faculty/students" className="btn btn-secondary btn-sm">View All Students</Link></div>
                {recentReports?.length > 0 ? (
                    <div className="table-container">
                        <table className="table">
                            <thead><tr><th>Student</th><th>Week</th><th>Submitted</th></tr></thead>
                            <tbody>
                                {recentReports.map(report => (
                                    <tr key={report.id}>
                                        <td>{report.allocation?.student?.name}</td>
                                        <td>Week {report.weekNumber}</td>
                                        <td>{new Date(report.submittedAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : <div className="card"><div className="empty-state"><FileText size={48} /><p>No recent reports</p></div></div>}
            </div>
        </div>
    );
}

export default FacultyDashboard;

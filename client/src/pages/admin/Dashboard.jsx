import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../api/axios';
import { Users, Building2, GraduationCap, CalendarCheck, AlertTriangle, Activity } from 'lucide-react';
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

    if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;
    const { stats, recentActivities } = data || {};

    return (
        <div>
            <div className="page-header"><h1>Admin Dashboard</h1><p>System overview and management</p></div>
            <div className="dashboard-grid">
                <div className="stat-card"><div className="stat-icon"><GraduationCap size={24} /></div><div className="stat-content"><div className="stat-value">{stats?.totalStudents || 0}</div><div className="stat-label">Total Students</div></div></div>
                <div className="stat-card"><div className="stat-icon" style={{ background: 'var(--gradient-secondary)' }}><Users size={24} /></div><div className="stat-content"><div className="stat-value">{stats?.totalFaculty || 0}</div><div className="stat-label">Total Faculty</div></div></div>
                <div className="stat-card"><div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}><Building2 size={24} /></div><div className="stat-content"><div className="stat-value">{stats?.totalStations || 0}</div><div className="stat-label">Approved Stations</div></div></div>
                <div className="stat-card"><div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}><CalendarCheck size={24} /></div><div className="stat-content"><div className="stat-value">{stats?.activeAllocations || 0}</div><div className="stat-label">Active Allocations</div></div></div>
                <div className="stat-card"><div className="stat-icon" style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}><AlertTriangle size={24} /></div><div className="stat-content"><div className="stat-value">{stats?.pendingStations || 0}</div><div className="stat-label">Pending Approvals</div></div></div>
                <div className="stat-card"><div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)' }}><Activity size={24} /></div><div className="stat-content"><div className="stat-value">{stats?.activeTimelines || 0}</div><div className="stat-label">Active Timelines</div></div></div>
            </div>

            <div className="card mt-lg">
                <h3>Quick Actions</h3>
                <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-md)', flexWrap: 'wrap' }}>
                    <Link to="/admin/timelines" className="btn btn-primary">Manage Timelines</Link>
                    <Link to="/admin/stations" className="btn btn-secondary">Review Stations</Link>
                    <Link to="/admin/allocations" className="btn btn-secondary">Run Allocation</Link>
                    <Link to="/admin/reports" className="btn btn-secondary">Generate Reports</Link>
                </div>
            </div>

            <div className="dashboard-section mt-lg">
                <h3 className="section-title">Recent Activity</h3>
                {recentActivities?.length > 0 ? (
                    <div className="table-container mt-md">
                        <table className="table">
                            <thead><tr><th>User</th><th>Action</th><th>Time</th></tr></thead>
                            <tbody>
                                {recentActivities.slice(0, 10).map(log => (
                                    <tr key={log.id}><td>{log.user?.email || 'System'}</td><td className="text-sm">{log.action}</td><td className="text-sm text-muted">{new Date(log.timestamp).toLocaleString()}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : <div className="card mt-md"><div className="empty-state"><p>No recent activity</p></div></div>}
            </div>
        </div>
    );
}

export default AdminDashboard;

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { stationAPI } from '../../api/axios';
import { Briefcase, FileText, Users, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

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

    if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;
    const { station, stats } = data || {};

    return (
        <div>
            <div className="page-header"><h1>Station Dashboard</h1><p>Welcome, {station?.name}</p></div>
            <div className="dashboard-grid">
                <div className="stat-card"><div className="stat-icon"><Briefcase size={24} /></div><div className="stat-content"><div className="stat-value">{stats?.activeOpportunities || 0}</div><div className="stat-label">Active Opportunities</div></div></div>
                <div className="stat-card"><div className="stat-icon" style={{ background: 'var(--gradient-secondary)' }}><FileText size={24} /></div><div className="stat-content"><div className="stat-value">{stats?.pendingApplications || 0}</div><div className="stat-label">Pending Applications</div></div></div>
                <div className="stat-card"><div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}><Users size={24} /></div><div className="stat-content"><div className="stat-value">{stats?.activeStudents || 0}</div><div className="stat-label">Active Students</div></div></div>
                <div className="stat-card"><div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}><CheckCircle size={24} /></div><div className="stat-content"><div className="stat-value">{stats?.completedStudents || 0}</div><div className="stat-label">Completed</div></div></div>
            </div>
            <div className="card mt-lg">
                <h3>Quick Actions</h3>
                <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-md)' }}>
                    <Link to="/station/opportunities" className="btn btn-primary">Manage Opportunities</Link>
                    <Link to="/station/applications" className="btn btn-secondary">View Applications</Link>
                    <Link to="/station/students" className="btn btn-secondary">View Students</Link>
                </div>
            </div>
        </div>
    );
}

export default StationDashboard;

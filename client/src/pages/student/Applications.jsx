import { useState, useEffect } from 'react';
import { studentAPI } from '../../api/axios';
import { Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

function Applications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchApplications(); }, []);

    const fetchApplications = async () => {
        try {
            const res = await studentAPI.getApplications();
            setApplications(res.data.applications);
        } catch (error) {
            toast.error('Failed to load applications');
        } finally {
            setLoading(false);
        }
    };

    const handleWithdraw = async (id) => {
        if (!confirm('Are you sure you want to withdraw this application?')) return;
        try {
            await studentAPI.withdrawApplication(id);
            toast.success('Application withdrawn');
            fetchApplications();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to withdraw');
        }
    };

    const getStatusBadge = (status) => ({
        PENDING: 'badge-warning', SHORTLISTED: 'badge-info', ACCEPTED: 'badge-success',
        REJECTED: 'badge-error', ALLOCATED: 'badge-success', WITHDRAWN: 'badge-error'
    }[status] || 'badge-primary');

    if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

    return (
        <div>
            <div className="page-header">
                <h1>My Applications</h1>
                <p>Track your PS and internship applications</p>
            </div>

            {applications.length === 0 ? (
                <div className="card"><div className="empty-state"><p>No applications yet</p></div></div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr><th>Position</th><th>Station</th><th>Type</th><th>Preference</th><th>Status</th><th>Applied</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                            {applications.map(app => (
                                <tr key={app.id}>
                                    <td><strong>{app.opportunity?.title}</strong></td>
                                    <td>{app.opportunity?.station?.name}</td>
                                    <td><span className="badge badge-primary">{app.opportunity?.type}</span></td>
                                    <td style={{ textAlign: 'center' }}>{app.preferenceOrder}</td>
                                    <td><span className={`badge ${getStatusBadge(app.status)}`}>{app.status}</span></td>
                                    <td>{new Date(app.appliedAt).toLocaleDateString()}</td>
                                    <td>
                                        {['PENDING', 'SHORTLISTED'].includes(app.status) && (
                                            <button className="btn btn-ghost btn-sm" onClick={() => handleWithdraw(app.id)}><Trash2 size={14} /></button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default Applications;

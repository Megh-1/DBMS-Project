import { useState, useEffect } from 'react';
import { stationAPI } from '../../api/axios';
import { Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

function StationApplications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchApplications(); }, []);

    const fetchApplications = async () => {
        try {
            const res = await stationAPI.getApplications();
            setApplications(res.data.applications);
        } catch (error) {
            toast.error('Failed to load applications');
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, status) => {
        try {
            await stationAPI.updateApplicationStatus(id, status);
            toast.success(`Application ${status.toLowerCase()}`);
            fetchApplications();
        } catch (error) {
            toast.error('Failed to update');
        }
    };

    const getStatusBadge = (status) => ({ PENDING: 'badge-warning', SHORTLISTED: 'badge-info', ACCEPTED: 'badge-success', REJECTED: 'badge-error' }[status] || 'badge-primary');

    if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

    return (
        <div>
            <div className="page-header"><h1>Applications</h1><p>Review and manage student applications</p></div>
            {applications.length === 0 ? (
                <div className="card"><div className="empty-state"><p>No applications received yet</p></div></div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead><tr><th>Student</th><th>Roll No</th><th>CGPA</th><th>Position</th><th>Preference</th><th>Status</th><th>Resume</th><th>Actions</th></tr></thead>
                        <tbody>
                            {applications.map(app => (
                                <tr key={app.id}>
                                    <td><strong>{app.student?.name}</strong><br /><span className="text-muted text-sm">{app.student?.department}</span></td>
                                    <td>{app.student?.rollNumber}</td>
                                    <td>{app.student?.cgpa?.toFixed(2)}</td>
                                    <td>{app.opportunity?.title}</td>
                                    <td style={{ textAlign: 'center' }}>{app.preferenceOrder}</td>
                                    <td><span className={`badge ${getStatusBadge(app.status)}`}>{app.status}</span></td>
                                    <td>{app.student?.resumeUrl ? <a href={app.student.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">View</a> : 'N/A'}</td>
                                    <td>
                                        {app.status === 'PENDING' && (
                                            <div style={{ display: 'flex', gap: 4 }}>
                                                <button className="btn btn-sm btn-success" onClick={() => updateStatus(app.id, 'SHORTLISTED')}><Check size={14} /></button>
                                                <button className="btn btn-sm btn-danger" onClick={() => updateStatus(app.id, 'REJECTED')}><X size={14} /></button>
                                            </div>
                                        )}
                                        {app.status === 'SHORTLISTED' && <button className="btn btn-sm btn-success" onClick={() => updateStatus(app.id, 'ACCEPTED')}>Accept</button>}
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

export default StationApplications;

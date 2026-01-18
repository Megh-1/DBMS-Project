import { useState, useEffect } from 'react';
import { stationAPI } from '../../api/axios';
import { CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

function StationStudents() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchStudents(); }, []);

    const fetchStudents = async () => {
        try {
            const res = await stationAPI.getAllocatedStudents();
            setStudents(res.data.students);
        } catch (error) {
            toast.error('Failed to load students');
        } finally {
            setLoading(false);
        }
    };

    const confirmAttendance = async (allocationId) => {
        try {
            await stationAPI.confirmAttendance(allocationId);
            toast.success('Attendance confirmed');
            fetchStudents();
        } catch (error) {
            toast.error('Failed to confirm');
        }
    };

    const confirmCompletion = async (allocationId) => {
        try {
            await stationAPI.confirmCompletion(allocationId);
            toast.success('Completion confirmed');
            fetchStudents();
        } catch (error) {
            toast.error('Failed to confirm');
        }
    };

    const getStatusBadge = (status) => ({ ACTIVE: 'badge-success', COMPLETED: 'badge-primary', WITHDRAWN: 'badge-error' }[status] || 'badge-primary');

    if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

    return (
        <div>
            <div className="page-header"><h1>Allocated Students</h1><p>Manage students allocated to your station</p></div>
            {students.length === 0 ? (
                <div className="card"><div className="empty-state"><p>No students allocated yet</p></div></div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead><tr><th>Student</th><th>Position</th><th>Status</th><th>Attendance</th><th>Completion</th><th>Actions</th></tr></thead>
                        <tbody>
                            {students.map(alloc => (
                                <tr key={alloc.id}>
                                    <td><strong>{alloc.student?.name}</strong><br /><span className="text-muted text-sm">{alloc.student?.rollNumber}</span></td>
                                    <td>{alloc.opportunity?.title}</td>
                                    <td><span className={`badge ${getStatusBadge(alloc.status)}`}>{alloc.status}</span></td>
                                    <td>{alloc.stationFeedback?.attendanceConfirmed ? <CheckCircle size={18} color="var(--color-success)" /> : '-'}</td>
                                    <td>{alloc.stationFeedback?.completionConfirmed ? <CheckCircle size={18} color="var(--color-success)" /> : '-'}</td>
                                    <td>
                                        {alloc.status === 'ACTIVE' && (
                                            <div style={{ display: 'flex', gap: 4 }}>
                                                {!alloc.stationFeedback?.attendanceConfirmed && <button className="btn btn-sm btn-secondary" onClick={() => confirmAttendance(alloc.id)}>Confirm Attendance</button>}
                                                {alloc.stationFeedback?.attendanceConfirmed && !alloc.stationFeedback?.completionConfirmed && <button className="btn btn-sm btn-success" onClick={() => confirmCompletion(alloc.id)}>Confirm Completion</button>}
                                            </div>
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

export default StationStudents;

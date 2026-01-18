import { useState, useEffect } from 'react';
import { facultyAPI } from '../../api/axios';
import toast from 'react-hot-toast';
import { SkeletonDashboard } from '../../components/ui/Skeleton';

function FacultyStudents() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchStudents(); }, []);

    const fetchStudents = async () => {
        try {
            const res = await facultyAPI.getAllocatedStudents();
            setStudents(res.data.students);
        } catch (error) {
            toast.error('Failed to load students');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => ({ ACTIVE: 'badge-success', COMPLETED: 'badge-primary', WITHDRAWN: 'badge-error' }[status] || 'badge-primary');

    if (loading) return null;

    return (
        <div>
            <div className="page-header"><h1>Students</h1><p>Students allocated to your stations</p></div>
            {students.length === 0 ? (
                <div className="card"><div className="empty-state"><p>No students allocated</p></div></div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead><tr><th>Name</th><th>Roll Number</th><th>Station</th><th>Position</th><th>Status</th></tr></thead>
                        <tbody>
                            {students.map(alloc => (
                                <tr key={alloc.id}>
                                    <td><strong>{alloc.student?.name}</strong></td>
                                    <td>{alloc.student?.rollNumber}</td>
                                    <td>{alloc.station?.name}</td>
                                    <td>{alloc.opportunity?.title}</td>
                                    <td><span className={`badge ${getStatusBadge(alloc.status)}`}>{alloc.status}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default FacultyStudents;

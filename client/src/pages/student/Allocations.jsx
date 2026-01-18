import { useState, useEffect } from 'react';
import { studentAPI } from '../../api/axios';
import toast from 'react-hot-toast';
import { SkeletonDashboard } from '../../components/ui/Skeleton';

function StudentAllocations() {
    const [allocations, setAllocations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchAllocations(); }, []);

    const fetchAllocations = async () => {
        try {
            const res = await studentAPI.getAllocations();
            setAllocations(res.data.allocations);
        } catch (error) {
            toast.error('Failed to load allocations');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => ({
        ACTIVE: 'badge-success', COMPLETED: 'badge-primary', WITHDRAWN: 'badge-error'
    }[status] || 'badge-primary');

    if (loading) return null;

    return (
        <div>
            <div className="page-header">
                <h1>My Allocations</h1>
                <p>View your PS and internship allocations</p>
            </div>

            {allocations.length === 0 ? (
                <div className="card"><div className="empty-state"><p>No allocations yet</p></div></div>
            ) : (
                <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
                    {allocations.map(alloc => (
                        <div key={alloc.id} className="card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
                                        <h3 style={{ margin: 0 }}>{alloc.opportunity?.title}</h3>
                                        <span className={`badge ${getStatusBadge(alloc.status)}`}>{alloc.status}</span>
                                    </div>
                                    <p className="text-muted">{alloc.station?.name} • {alloc.station?.location}</p>
                                    <p className="text-sm text-muted mt-sm">
                                        {alloc.startDate && `${new Date(alloc.startDate).toLocaleDateString()} - ${new Date(alloc.endDate).toLocaleDateString()}`}
                                    </p>
                                    {alloc.grade && (
                                        <div className="mt-md">
                                            <span className="badge badge-success">Grade: {alloc.grade.letterGrade}</span>
                                            <span className="text-sm text-muted ml-sm">Credits: {alloc.grade.creditsEarned}</span>
                                        </div>
                                    )}
                                </div>
                                <div><span className="badge badge-primary">{alloc.type}</span></div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default StudentAllocations;

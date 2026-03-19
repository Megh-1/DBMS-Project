import { useState, useEffect } from 'react';
import { adminAPI } from '../../api/axios';
import { Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { SkeletonDashboard } from '../../components/ui/Skeleton';

function GradingManagement() {
    const [pendingGrades, setPendingGrades] = useState([]);
    const [schemes, setSchemes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState([]);

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const [gRes, sRes] = await Promise.all([adminAPI.getPendingGrades(), adminAPI.getGradingSchemes()]);
            setPendingGrades(gRes.data.grades);
            setSchemes(sRes.data.schemes);
        } catch { toast.error('Failed to load'); } finally { setLoading(false); }
    };

    const toggleSelect = (id) => {
        setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    const publishSelected = async () => {
        if (selected.length === 0) { toast.error('Select grades to publish'); return; }
        try {
            await adminAPI.publishGrades(selected);
            toast.success(`${selected.length} grades published`);
            setSelected([]);
            fetchData();
        } catch { toast.error('Failed to publish'); }
    };

    if (loading) return null;

    return (
        <div>
            <div className="page-header"><h1>Grading Management</h1><p>Review and publish student grades</p></div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-lg)' }}>
                <div className="card">
                    <h3 className="mb-md">Grading Scheme</h3>
                    <div className="table-container">
                        <table className="table">
                            <thead><tr><th>Grade</th><th>Min Score</th><th>Max Score</th><th>Points</th></tr></thead>
                            <tbody>
                                {schemes.map(s => (
                                    <tr key={s.id}><td><span className="badge badge-primary">{s.letterGrade}</span></td><td>{s.minScore}</td><td>{s.maxScore}</td><td>{s.gradePoints}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                        <h3>Pending Grades ({pendingGrades.length})</h3>
                        {selected.length > 0 && <button className="btn btn-success btn-sm" onClick={publishSelected}><Check size={14} /> Publish ({selected.length})</button>}
                    </div>

                    {pendingGrades.length === 0 ? <div className="empty-state"><p>No pending grades</p></div> : (
                        <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                            {pendingGrades.map(g => (
                                <div key={g.id} onClick={() => toggleSelect(g.id)} style={{
                                    padding: 'var(--space-sm)', marginBottom: 'var(--space-xs)',
                                    background: selected.includes(g.id) ? 'var(--color-primary-glow)' : 'var(--color-surface)',
                                    borderRadius: 'var(--radius-sm)', cursor: 'pointer'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <strong>{g.allocation?.student?.name}</strong>
                                        <span className="badge badge-warning">{g.letterGrade}</span>
                                    </div>
                                    <span className="text-sm text-muted">{g.allocation?.station?.name}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default GradingManagement;

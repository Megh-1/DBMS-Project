import { useState, useEffect } from 'react';
import { adminAPI } from '../../api/axios';
import { Play, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

function Allocations() {
    const [allocations, setAllocations] = useState([]);
    const [timelines, setTimelines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [running, setRunning] = useState(false);
    const [selectedTimeline, setSelectedTimeline] = useState('');
    const [results, setResults] = useState(null);

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const [aRes, tRes] = await Promise.all([adminAPI.getAllocations({}), adminAPI.getTimelines()]);
            setAllocations(aRes.data.allocations);
            setTimelines(tRes.data.timelines.filter(t => t.isActive));
        } catch { toast.error('Failed to load'); } finally { setLoading(false); }
    };

    const runAllocation = async () => {
        if (!selectedTimeline) { toast.error('Select a timeline'); return; }
        setRunning(true);
        try {
            const res = await adminAPI.runAllocation(selectedTimeline);
            setResults(res.data.results);
            toast.success(`Allocated ${res.data.results.allocated.length} students`);
            fetchData();
        } catch (err) { toast.error(err.response?.data?.error || 'Allocation failed'); }
        finally { setRunning(false); }
    };

    const getStatusBadge = (status) => ({ ACTIVE: 'badge-success', COMPLETED: 'badge-primary', WITHDRAWN: 'badge-error' }[status] || 'badge-primary');

    if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

    return (
        <div>
            <div className="page-header"><h1>Allocations</h1><p>Run allocation algorithm and manage student placements</p></div>

            <div className="card mb-lg">
                <h3 className="mb-md">Run Allocation</h3>
                <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'flex-end' }}>
                    <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                        <label className="form-label">Select Timeline</label>
                        <select className="form-select" value={selectedTimeline} onChange={e => setSelectedTimeline(e.target.value)}>
                            <option value="">Select timeline...</option>
                            {timelines.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                    </div>
                    <button className="btn btn-primary" onClick={runAllocation} disabled={running || !selectedTimeline}>
                        {running ? <><RefreshCw size={18} className="spin" /> Running...</> : <><Play size={18} /> Run Allocation</>}
                    </button>
                </div>

                {results && (
                    <div className="mt-lg" style={{ padding: 'var(--space-md)', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)' }}>
                        <h4>Results</h4>
                        <p className="text-sm mt-sm">✅ Allocated: {results.allocated.length} students</p>
                        <p className="text-sm">⚠️ Unallocated: {results.unallocated.length} students</p>
                        {results.errors.length > 0 && <p className="text-sm text-error">❌ Errors: {results.errors.length}</p>}
                    </div>
                )}
            </div>

            <div className="section-header"><h3 className="section-title">All Allocations</h3></div>
            {allocations.length === 0 ? <div className="card"><div className="empty-state"><p>No allocations yet</p></div></div> : (
                <div className="table-container">
                    <table className="table">
                        <thead><tr><th>Student</th><th>Roll No</th><th>Station</th><th>Position</th><th>Type</th><th>Status</th><th>Grade</th></tr></thead>
                        <tbody>
                            {allocations.map(a => (
                                <tr key={a.id}>
                                    <td><strong>{a.student?.name}</strong></td>
                                    <td>{a.student?.rollNumber}</td>
                                    <td>{a.station?.name}</td>
                                    <td>{a.opportunity?.title}</td>
                                    <td><span className="badge badge-primary">{a.type}</span></td>
                                    <td><span className={`badge ${getStatusBadge(a.status)}`}>{a.status}</span></td>
                                    <td>{a.grade ? <span className="badge badge-success">{a.grade.letterGrade}</span> : '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <style>{`.spin { animation: spin 1s linear infinite; } @keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}

export default Allocations;

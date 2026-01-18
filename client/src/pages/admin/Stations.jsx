import { useState, useEffect } from 'react';
import { adminAPI } from '../../api/axios';
import { Check, X, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

function Stations() {
    const [stations, setStations] = useState([]);
    const [pending, setPending] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState('all');

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const [allRes, pendingRes] = await Promise.all([adminAPI.getStations(), adminAPI.getPendingStations()]);
            setStations(allRes.data.stations);
            setPending(pendingRes.data.stations);
        } catch { toast.error('Failed to load'); } finally { setLoading(false); }
    };

    const handleApprove = async (id) => {
        try { await adminAPI.approveStation(id); toast.success('Station approved'); fetchData(); } catch { toast.error('Failed'); }
    };

    const handleReject = async (id) => {
        const reason = prompt('Rejection reason:');
        if (reason === null) return;
        try { await adminAPI.rejectStation(id, reason); toast.success('Station rejected'); fetchData(); } catch { toast.error('Failed'); }
    };

    if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

    const displayList = tab === 'pending' ? pending : stations;

    return (
        <div>
            <div className="page-header"><h1>Stations Management</h1><p>Approve and manage PS stations and companies</p></div>

            <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
                <button className={`btn ${tab === 'all' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('all')}>All Stations ({stations.length})</button>
                <button className={`btn ${tab === 'pending' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('pending')}>Pending Approval ({pending.length})</button>
            </div>

            {displayList.length === 0 ? <div className="card"><div className="empty-state"><p>No stations {tab === 'pending' ? 'pending approval' : 'found'}</p></div></div> : (
                <div className="table-container">
                    <table className="table">
                        <thead><tr><th>Station</th><th>Type</th><th>Location</th><th>Industry</th><th>Status</th><th>Stats</th><th>Actions</th></tr></thead>
                        <tbody>
                            {displayList.map(s => (
                                <tr key={s.id}>
                                    <td><strong>{s.name}</strong><br /><span className="text-muted text-sm">{s.contactEmail}</span></td>
                                    <td><span className="badge badge-primary">{s.type}</span></td>
                                    <td><MapPin size={12} style={{ verticalAlign: 'middle' }} /> {s.location}</td>
                                    <td>{s.industry || 'N/A'}</td>
                                    <td><span className={`badge ${s.isApproved ? 'badge-success' : 'badge-warning'}`}>{s.isApproved ? 'Approved' : 'Pending'}</span></td>
                                    <td className="text-sm">{s._count?.opportunities || 0} opps, {s._count?.allocations || 0} allocs</td>
                                    <td>
                                        {!s.isApproved && (
                                            <div style={{ display: 'flex', gap: 4 }}>
                                                <button className="btn btn-sm btn-success" onClick={() => handleApprove(s.id)}><Check size={14} /></button>
                                                <button className="btn btn-sm btn-danger" onClick={() => handleReject(s.id)}><X size={14} /></button>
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

export default Stations;

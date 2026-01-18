import { useState, useEffect } from 'react';
import { studentAPI } from '../../api/axios';
import { Search, MapPin, DollarSign, Clock, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { SkeletonDashboard } from '../../components/ui/Skeleton';

function Opportunities() {
    const [opportunities, setOpportunities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ type: '', search: '' });
    const [applying, setApplying] = useState(null);
    const [preference, setPreference] = useState(1);

    useEffect(() => { fetchOpportunities(); }, [filters]);

    const fetchOpportunities = async () => {
        try {
            const res = await studentAPI.getOpportunities(filters);
            setOpportunities(res.data.opportunities);
        } catch (error) {
            toast.error('Failed to load opportunities');
        } finally {
            setLoading(false);
        }
    };

    const handleApply = async (opportunityId) => {
        try {
            await studentAPI.createApplication({ opportunityId, preferenceOrder: preference });
            toast.success('Application submitted!');
            setApplying(null);
            fetchOpportunities();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to apply');
        }
    };

    const getTypeColor = (type) => ({
        PS1: 'badge-primary', PS2: 'badge-info', SUMMER_INTERNSHIP: 'badge-warning'
    }[type] || 'badge-primary');

    return (
        <div>
            <div className="page-header">
                <h1>Opportunities</h1>
                <p>Browse and apply for PS stations and internships</p>
            </div>

            <div className="card mb-lg">
                <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
                        <Search size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                        <input
                            className="form-input"
                            placeholder="Search opportunities..."
                            value={filters.search}
                            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                            style={{ paddingLeft: 40 }}
                        />
                    </div>
                    <select className="form-select" style={{ width: 180 }} value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
                        <option value="">All Types</option>
                        <option value="PS1">PS-1</option>
                        <option value="PS2">PS-2</option>
                        <option value="SUMMER_INTERNSHIP">Summer Internship</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <SkeletonDashboard />
            ) : opportunities.length === 0 ? (
                <div className="card"><div className="empty-state"><p>No opportunities found matching your criteria</p></div></div>
            ) : (
                <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
                    {opportunities.map(opp => (
                        <div key={opp.id} className="card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 'var(--space-md)' }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
                                        <h3 style={{ margin: 0 }}>{opp.title}</h3>
                                        <span className={`badge ${getTypeColor(opp.type)}`}>{opp.type.replace('_', ' ')}</span>
                                    </div>
                                    <p className="text-muted mb-md">{opp.station?.name}</p>

                                    <div style={{ display: 'flex', gap: 'var(--space-lg)', flexWrap: 'wrap', color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={14} /> {opp.station?.location}</span>
                                        {opp.stipend && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><DollarSign size={14} /> ₹{opp.stipend}/month</span>}
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={14} /> {opp.durationWeeks} weeks</span>
                                    </div>

                                    {opp.description && <p className="text-muted mt-md" style={{ fontSize: 'var(--font-size-sm)' }}>{opp.description.substring(0, 200)}...</p>}

                                    <div className="mt-md" style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                                        <span>Min CGPA: {opp.minCgpa} • Slots: {opp.slotsAvailable} • Deadline: {new Date(opp.applicationDeadline).toLocaleDateString()}</span>
                                    </div>
                                </div>

                                <div>
                                    {applying === opp.id ? (
                                        <div className="card" style={{ padding: 'var(--space-md)', minWidth: 200 }}>
                                            <p className="text-sm mb-sm">Select Preference Order</p>
                                            <select className="form-select mb-sm" value={preference} onChange={(e) => setPreference(parseInt(e.target.value))}>
                                                {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>Preference {n}</option>)}
                                            </select>
                                            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                                                <button className="btn btn-primary btn-sm" onClick={() => handleApply(opp.id)}><Send size={14} /> Apply</button>
                                                <button className="btn btn-ghost btn-sm" onClick={() => setApplying(null)}>Cancel</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <button className="btn btn-primary" onClick={() => setApplying(opp.id)}>Apply Now</button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Opportunities;

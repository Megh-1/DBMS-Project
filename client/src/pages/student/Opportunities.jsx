import { useState, useEffect } from 'react';
import { studentAPI } from '../../api/axios';
import { Search, MapPin, DollarSign, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { SkeletonDashboard } from '../../components/ui/Skeleton';

function Opportunities() {
    const [opportunities, setOpportunities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ type: '', search: '' });
    const [applyingId, setApplyingId] = useState(null);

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
        const selectedOpportunity = opportunities.find((opp) => opp.id === opportunityId);
        if (
            !selectedOpportunity ||
            selectedOpportunity.isExpired ||
            selectedOpportunity.canApply === false ||
            selectedOpportunity.hasApplied
        ) {
            toast.error('This opportunity is no longer accepting applications');
            return;
        }

        try {
            setApplyingId(opportunityId);
            const response = await studentAPI.createApplication({ opportunityId });
            const assignedPreference = response.data.application?.preferenceOrder;

            toast.success(
                assignedPreference
                    ? `Added to your applications as preference ${assignedPreference}`
                    : 'Application submitted!'
            );

            await fetchOpportunities();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to apply');
        } finally {
            setApplyingId(null);
        }
    };

    const getTypeColor = (type) => ({
        PS1: 'badge-primary', PS2: 'badge-info', SUMMER_INTERNSHIP: 'badge-warning'
    }[type] || 'badge-primary');

    const getStatusBadge = (opp) => {
        if (opp.isExpired) return 'badge-error';
        if (opp.applicationStatus === 'WITHDRAWN') return 'badge-error';
        if (opp.hasApplied) return 'badge-info';
        if (opp.canApply === false) return 'badge-warning';
        return 'badge-success';
    };

    const getStatusLabel = (opp) => {
        if (opp.isExpired) return 'Expired';
        if (opp.applicationStatus === 'WITHDRAWN') return 'Withdrawn';
        if (opp.hasApplied) return 'Applied';
        if (opp.canApply === false) return 'Closed';
        return 'Open';
    };

    const formatTypeLabel = (type) => type.replaceAll('_', ' ');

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
                        <div
                            key={opp.id}
                            className="card"
                            style={{ opacity: opp.isExpired ? 0.82 : 1 }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 'var(--space-md)' }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
                                        <h3 style={{ margin: 0 }}>{opp.title}</h3>
                                        <span className={`badge ${getTypeColor(opp.type)}`}>{formatTypeLabel(opp.type)}</span>
                                        <span className={`badge ${getStatusBadge(opp)}`}>{getStatusLabel(opp)}</span>
                                    </div>
                                    <p className="text-muted mb-md">{opp.station?.name}</p>

                                    <div style={{ display: 'flex', gap: 'var(--space-lg)', flexWrap: 'wrap', color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={14} /> {opp.station?.location}</span>
                                        {opp.stipend && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><DollarSign size={14} /> ₹{opp.stipend}/month</span>}
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={14} /> {opp.durationWeeks} weeks</span>
                                    </div>

                                    {opp.description && (
                                        <p className="text-muted mt-md" style={{ fontSize: 'var(--font-size-sm)' }}>
                                            {opp.description.length > 200 ? `${opp.description.substring(0, 200)}...` : opp.description}
                                        </p>
                                    )}

                                    <div className="mt-md" style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                                        <span>
                                            Min CGPA: {opp.minCgpa} • Slots: {opp.slotsAvailable} • {opp.isExpired ? 'Expired on' : 'Apply by'}: {new Date(opp.applicationDeadline).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    {opp.isExpired || opp.canApply === false || opp.hasApplied ? (
                                        <button className="btn btn-secondary" disabled>
                                            {opp.isExpired
                                                ? 'Expired'
                                                : opp.hasApplied
                                                    ? opp.applicationStatus === 'WITHDRAWN'
                                                        ? 'Withdrawn'
                                                        : `Applied${opp.applicationPreferenceOrder ? ` #${opp.applicationPreferenceOrder}` : ''}`
                                                    : 'Closed'}
                                        </button>
                                    ) : (
                                        <button
                                            className="btn btn-primary"
                                            onClick={() => handleApply(opp.id)}
                                            disabled={applyingId === opp.id}
                                        >
                                            {applyingId === opp.id ? 'Applying...' : 'Apply Now'}
                                        </button>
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

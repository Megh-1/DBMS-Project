import { useEffect, useRef, useState } from 'react';
import { studentAPI } from '../../api/axios';
import { GripVertical, Trash2 } from 'lucide-react';
import { Reorder } from 'motion/react';
import toast from 'react-hot-toast';
import { SkeletonDashboard } from '../../components/ui/Skeleton';

const EDITABLE_STATUSES = ['PENDING', 'SHORTLISTED', 'ACCEPTED'];

function Applications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [savingTimelineId, setSavingTimelineId] = useState(null);
    const pendingTimelineOrdersRef = useRef({});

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

    const formatTypeLabel = (type) => type?.replaceAll('_', ' ') || 'Unknown';

    const buildTimelineGroups = () => {
        const groups = new Map();

        applications.forEach((application) => {
            const timeline = application.opportunity?.timeline;
            const timelineId = timeline?.id || `untimed-${application.id}`;

            if (!groups.has(timelineId)) {
                groups.set(timelineId, {
                    id: timelineId,
                    name: timeline?.name || 'Unscheduled Cycle',
                    type: timeline?.type || null,
                    editableApplications: [],
                    lockedApplications: [],
                });
            }

            const targetGroup = groups.get(timelineId);
            if (EDITABLE_STATUSES.includes(application.status)) {
                targetGroup.editableApplications.push(application);
            } else {
                targetGroup.lockedApplications.push(application);
            }
        });

        return Array.from(groups.values())
            .map((group) => ({
                ...group,
                editableApplications: group.editableApplications.sort((left, right) => left.preferenceOrder - right.preferenceOrder),
                lockedApplications: group.lockedApplications.sort((left, right) => new Date(right.appliedAt) - new Date(left.appliedAt)),
            }))
            .sort((left, right) => {
                const leftOpen = left.editableApplications.length > 0 ? 0 : 1;
                const rightOpen = right.editableApplications.length > 0 ? 0 : 1;

                if (leftOpen !== rightOpen) return leftOpen - rightOpen;
                return left.name.localeCompare(right.name);
            });
    };

    const updateTimelinePreview = (timelineId, reorderedApplications) => {
        pendingTimelineOrdersRef.current[timelineId] = reorderedApplications.map((application) => application.id);
        const preferenceById = new Map(
            reorderedApplications.map((application, index) => [application.id, index + 1])
        );

        setApplications((currentApplications) => currentApplications.map((application) => {
            if (application.opportunity?.timeline?.id !== timelineId || !preferenceById.has(application.id)) {
                return application;
            }

            return {
                ...application,
                preferenceOrder: preferenceById.get(application.id),
            };
        }));
    };

    const persistTimelineOrder = async (timelineId) => {
        const applicationIds = pendingTimelineOrdersRef.current[timelineId]
            || applications
                .filter((application) => application.opportunity?.timeline?.id === timelineId && EDITABLE_STATUSES.includes(application.status))
                .sort((left, right) => left.preferenceOrder - right.preferenceOrder)
                .map((application) => application.id);

        if (applicationIds.length < 2) {
            return;
        }

        try {
            setSavingTimelineId(timelineId);
            await studentAPI.reorderApplications(applicationIds);
            toast.success('Application order updated');
            await fetchApplications();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to update application order');
            await fetchApplications();
        } finally {
            delete pendingTimelineOrdersRef.current[timelineId];
            setSavingTimelineId(null);
        }
    };

    const timelineGroups = buildTimelineGroups();

    if (loading) return <SkeletonDashboard />;

    return (
        <div>
            <div className="page-header">
                <h1>My Applications</h1>
                <p>Track your PS and internship applications and drag active choices to reorder them inside a timeline.</p>
            </div>

            {applications.length === 0 ? (
                <div className="card"><div className="empty-state"><p>No applications yet</p></div></div>
            ) : (
                <div style={{ display: 'grid', gap: 'var(--space-lg)' }}>
                    {timelineGroups.map((group) => (
                        <section key={group.id} className="card" style={{ display: 'grid', gap: 'var(--space-md)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
                                <div>
                                    <h3 style={{ marginBottom: 'var(--space-xs)' }}>{group.name}</h3>
                                    <p className="text-muted" style={{ fontSize: 'var(--font-size-sm)' }}>
                                        {group.type ? `${formatTypeLabel(group.type)} cycle` : 'Timeline not set'}
                                    </p>
                                </div>
                                <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center', flexWrap: 'wrap' }}>
                                    {group.editableApplications.length > 0 && (
                                        <span className="badge badge-info">
                                            {group.editableApplications.length > 1 ? 'Drag to reorder' : 'Single active choice'}
                                        </span>
                                    )}
                                    {savingTimelineId === group.id && (
                                        <span className="badge badge-warning">Saving order...</span>
                                    )}
                                </div>
                            </div>

                            {group.editableApplications.length > 0 && (
                                <div>
                                    <p className="text-muted" style={{ fontSize: 'var(--font-size-sm)', marginBottom: 'var(--space-md)' }}>
                                        Higher items have higher priority during allocation for this timeline.
                                    </p>
                                    <Reorder.Group
                                        axis="y"
                                        values={group.editableApplications}
                                        onReorder={(nextOrder) => updateTimelinePreview(group.id, nextOrder)}
                                        style={{ display: 'grid', gap: 'var(--space-sm)', listStyle: 'none', padding: 0, margin: 0 }}
                                    >
                                        {group.editableApplications.map((application) => (
                                            <Reorder.Item
                                                key={application.id}
                                                value={application}
                                                dragListener={group.editableApplications.length > 1 && savingTimelineId !== group.id}
                                                dragMomentum={false}
                                                onDragEnd={() => persistTimelineOrder(group.id)}
                                                whileDrag={{ scale: 1.01, boxShadow: 'var(--shadow-md)' }}
                                                style={{ listStyle: 'none' }}
                                            >
                                                <div
                                                    className="card"
                                                    style={{
                                                        padding: 'var(--space-md)',
                                                        border: '1px solid var(--color-border-strong)',
                                                        cursor: group.editableApplications.length > 1 ? 'grab' : 'default',
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        alignItems: 'center',
                                                        gap: 'var(--space-md)',
                                                        flexWrap: 'wrap',
                                                    }}
                                                >
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', flex: 1, minWidth: 240 }}>
                                                        <div
                                                            style={{
                                                                width: 40,
                                                                height: 40,
                                                                borderRadius: 'var(--radius-sm)',
                                                                border: '1px solid var(--color-border)',
                                                                display: 'grid',
                                                                placeItems: 'center',
                                                                color: 'var(--color-text-muted)',
                                                                background: 'var(--color-surface-soft)',
                                                            }}
                                                        >
                                                            <GripVertical size={18} />
                                                        </div>
                                                        <div>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', flexWrap: 'wrap', marginBottom: 'var(--space-xs)' }}>
                                                                <strong>{application.opportunity?.title}</strong>
                                                                <span className="badge badge-primary">{formatTypeLabel(application.opportunity?.type)}</span>
                                                                <span className={`badge ${getStatusBadge(application.status)}`}>{application.status}</span>
                                                            </div>
                                                            <p className="text-muted" style={{ fontSize: 'var(--font-size-sm)' }}>
                                                                {application.opportunity?.station?.name} • Applied {new Date(application.appliedAt).toLocaleDateString()}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                                                        <span className="badge badge-success">Priority {application.preferenceOrder}</span>
                                                        {['PENDING', 'SHORTLISTED'].includes(application.status) && (
                                                            <button className="btn btn-ghost btn-sm" onClick={() => handleWithdraw(application.id)}>
                                                                <Trash2 size={14} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </Reorder.Item>
                                        ))}
                                    </Reorder.Group>
                                </div>
                            )}

                            {group.lockedApplications.length > 0 && (
                                <div style={{ display: 'grid', gap: 'var(--space-sm)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                                        <p className="text-muted" style={{ fontSize: 'var(--font-size-sm)' }}>
                                            Locked records cannot be reordered because their outcome is already decided.
                                        </p>
                                        <span className="badge badge-info">History</span>
                                    </div>
                                    {group.lockedApplications.map((application) => (
                                        <div
                                            key={application.id}
                                            className="card"
                                            style={{
                                                padding: 'var(--space-md)',
                                                opacity: 0.8,
                                                border: '1px solid var(--color-border)',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                gap: 'var(--space-md)',
                                                flexWrap: 'wrap',
                                            }}
                                        >
                                            <div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', flexWrap: 'wrap', marginBottom: 'var(--space-xs)' }}>
                                                    <strong>{application.opportunity?.title}</strong>
                                                    <span className="badge badge-primary">{formatTypeLabel(application.opportunity?.type)}</span>
                                                    <span className={`badge ${getStatusBadge(application.status)}`}>{application.status}</span>
                                                </div>
                                                <p className="text-muted" style={{ fontSize: 'var(--font-size-sm)' }}>
                                                    {application.opportunity?.station?.name} • Applied {new Date(application.appliedAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <span className="badge badge-info">Priority {application.preferenceOrder}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Applications;

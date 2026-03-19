import { useState, useEffect } from 'react';
import { stationAPI } from '../../api/axios';
import toast from 'react-hot-toast';
import { SkeletonDashboard } from '../../components/ui/Skeleton';

function StationProfile() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchProfile(); }, []);

    const fetchProfile = async () => {
        try {
            const res = await stationAPI.getStationProfile();
            setProfile(res.data);
        } catch (error) {
            toast.error('Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return null;
    const { station, mentor } = profile || {};

    return (
        <div>
            <div className="page-header"><h1>Station Profile</h1><p>View and update station information</p></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-lg)' }}>
                <div className="card">
                    <h3 className="mb-md">Station Details</h3>
                    <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
                        <div><span className="text-muted text-sm">Name</span><p style={{ fontWeight: 500 }}>{station?.name}</p></div>
                        <div><span className="text-muted text-sm">Type</span><p><span className="badge badge-primary">{station?.type}</span></p></div>
                        <div><span className="text-muted text-sm">Industry</span><p>{station?.industry || 'N/A'}</p></div>
                        <div><span className="text-muted text-sm">Location</span><p>{station?.location}</p></div>
                        <div><span className="text-muted text-sm">Website</span><p>{station?.website ? <a href={station.website} target="_blank" rel="noopener noreferrer">{station.website}</a> : 'N/A'}</p></div>
                    </div>
                </div>
                <div className="card">
                    <h3 className="mb-md">Contact & Status</h3>
                    <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
                        <div><span className="text-muted text-sm">Contact Email</span><p>{station?.contactEmail}</p></div>
                        <div><span className="text-muted text-sm">Contact Phone</span><p>{station?.contactPhone || 'N/A'}</p></div>
                        <div><span className="text-muted text-sm">Approval Status</span><p><span className={`badge ${station?.isApproved ? 'badge-success' : 'badge-warning'}`}>{station?.isApproved ? 'Approved' : 'Pending'}</span></p></div>
                        <div><span className="text-muted text-sm">Mentor</span><p>{mentor?.name} ({mentor?.designation})</p></div>
                    </div>
                </div>
            </div>
            {station?.description && <div className="card mt-lg"><h3 className="mb-md">Description</h3><p className="text-muted">{station.description}</p></div>}
        </div>
    );
}

export default StationProfile;

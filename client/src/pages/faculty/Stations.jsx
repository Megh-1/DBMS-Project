import { useState, useEffect } from 'react';
import { facultyAPI } from '../../api/axios';
import { MapPin, Users } from 'lucide-react';
import toast from 'react-hot-toast';

function FacultyStations() {
    const [stations, setStations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchStations(); }, []);

    const fetchStations = async () => {
        try {
            const res = await facultyAPI.getAssignedStations();
            setStations(res.data.stations);
        } catch (error) {
            toast.error('Failed to load stations');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

    return (
        <div>
            <div className="page-header"><h1>My Stations</h1><p>Stations assigned to you for evaluation</p></div>
            {stations.length === 0 ? (
                <div className="card"><div className="empty-state"><p>No stations assigned</p></div></div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 'var(--space-md)' }}>
                    {stations.map(station => (
                        <div key={station.id} className="card">
                            <h3 style={{ marginBottom: 'var(--space-sm)' }}>{station.name}</h3>
                            <p className="text-muted text-sm mb-md"><MapPin size={14} style={{ verticalAlign: 'middle' }} /> {station.location}</p>
                            <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
                                <span className="badge badge-primary">{station.type}</span>
                                <span className="text-sm"><Users size={14} style={{ verticalAlign: 'middle' }} /> {station.activeStudents} active students</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default FacultyStations;

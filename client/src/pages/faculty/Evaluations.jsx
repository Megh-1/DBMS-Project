import { useState, useEffect } from 'react';
import { facultyAPI } from '../../api/axios';
import { Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { SkeletonDashboard } from '../../components/ui/Skeleton';

function Evaluations() {
    const [evaluations, setEvaluations] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ allocationId: '', evaluationType: 'MID_TERM', technicalScore: 70, communicationScore: 70, professionalismScore: 70, comments: '' });

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const [evalRes, studRes] = await Promise.all([facultyAPI.getEvaluations(), facultyAPI.getAllocatedStudents()]);
            setEvaluations(evalRes.data.evaluations);
            setStudents(studRes.data.students.filter(s => s.status === 'ACTIVE'));
        } catch (error) {
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await facultyAPI.submitEvaluation(form);
            toast.success('Evaluation submitted');
            setShowModal(false);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to submit');
        }
    };

    if (loading) return null;

    return (
        <div>
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><h1>Evaluations</h1><p>Submit student evaluations</p></div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={18} /> New Evaluation</button>
            </div>

            {evaluations.length === 0 ? (
                <div className="card"><div className="empty-state"><p>No evaluations submitted yet</p></div></div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead><tr><th>Student</th><th>Station</th><th>Type</th><th>Overall Score</th><th>Date</th></tr></thead>
                        <tbody>
                            {evaluations.map(ev => (
                                <tr key={ev.id}>
                                    <td><strong>{ev.allocation?.student?.name}</strong></td>
                                    <td>{ev.allocation?.station?.name}</td>
                                    <td><span className="badge badge-primary">{ev.evaluationType.replace('_', '-')}</span></td>
                                    <td>{ev.overallScore.toFixed(1)}</td>
                                    <td>{new Date(ev.evaluatedAt).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header"><h3 className="modal-title">New Evaluation</h3><button className="modal-close" onClick={() => setShowModal(false)}><X size={20} /></button></div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Student</label>
                                    <select className="form-select" value={form.allocationId} onChange={e => setForm({ ...form, allocationId: e.target.value })} required>
                                        <option value="">Select student</option>
                                        {students.map(s => <option key={s.id} value={s.id}>{s.student?.name} - {s.station?.name}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Evaluation Type</label>
                                    <select className="form-select" value={form.evaluationType} onChange={e => setForm({ ...form, evaluationType: e.target.value })}>
                                        <option value="MID_TERM">Mid-Term</option>
                                        <option value="FINAL">Final</option>
                                    </select>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 'var(--space-md)' }}>
                                    <div className="form-group"><label className="form-label">Technical ({form.technicalScore})</label><input type="range" min="0" max="100" value={form.technicalScore} onChange={e => setForm({ ...form, technicalScore: parseInt(e.target.value) })} /></div>
                                    <div className="form-group"><label className="form-label">Communication ({form.communicationScore})</label><input type="range" min="0" max="100" value={form.communicationScore} onChange={e => setForm({ ...form, communicationScore: parseInt(e.target.value) })} /></div>
                                    <div className="form-group"><label className="form-label">Professionalism ({form.professionalismScore})</label><input type="range" min="0" max="100" value={form.professionalismScore} onChange={e => setForm({ ...form, professionalismScore: parseInt(e.target.value) })} /></div>
                                </div>
                                <div className="form-group"><label className="form-label">Comments</label><textarea className="form-textarea" value={form.comments} onChange={e => setForm({ ...form, comments: e.target.value })} placeholder="Optional feedback..."></textarea></div>
                            </div>
                            <div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button type="submit" className="btn btn-primary">Submit</button></div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Evaluations;

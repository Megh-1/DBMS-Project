import { useState, useEffect } from 'react';
import { adminAPI } from '../../api/axios';
import { Download, BarChart3, PieChart, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';

function Reports() {
    const [analytics, setAnalytics] = useState(null);
    const [compliance, setCompliance] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const [aRes, cRes] = await Promise.all([adminAPI.getAnalytics(), adminAPI.getComplianceReport()]);
            setAnalytics(aRes.data);
            setCompliance(cRes.data.compliance);
        } catch { toast.error('Failed to load'); } finally { setLoading(false); }
    };

    const downloadReport = async (type) => {
        try {
            const res = await adminAPI.generateReports(type);
            const blob = new Blob([JSON.stringify(res.data.report, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a'); a.href = url; a.download = `${type}_report.json`; a.click();
            toast.success('Report downloaded');
        } catch { toast.error('Failed to generate'); }
    };

    if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

    return (
        <div>
            <div className="page-header"><h1>Reports & Analytics</h1><p>Generate reports and view system analytics</p></div>

            <div className="card mb-lg">
                <h3 className="mb-md">Generate Reports</h3>
                <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
                    <button className="btn btn-secondary" onClick={() => downloadReport('allocations')}><Download size={18} /> Allocations Report</button>
                    <button className="btn btn-secondary" onClick={() => downloadReport('grades')}><Download size={18} /> Grades Report</button>
                    <button className="btn btn-secondary" onClick={() => downloadReport('stations')}><Download size={18} /> Stations Report</button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-lg)' }}>
                <div className="card">
                    <h3 className="mb-md"><BarChart3 size={20} style={{ verticalAlign: 'middle' }} /> Allocations by Type</h3>
                    {analytics?.allocationsByType?.map(item => (
                        <div key={item.type} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-sm) 0', borderBottom: '1px solid var(--color-border)' }}>
                            <span>{item.type}</span><strong>{item._count}</strong>
                        </div>
                    ))}
                </div>

                <div className="card">
                    <h3 className="mb-md"><PieChart size={20} style={{ verticalAlign: 'middle' }} /> Grade Distribution</h3>
                    {analytics?.gradeDistribution?.map(item => (
                        <div key={item.letterGrade} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-sm) 0', borderBottom: '1px solid var(--color-border)' }}>
                            <span className="badge badge-primary">{item.letterGrade}</span><strong>{item._count}</strong>
                        </div>
                    ))}
                </div>

                <div className="card">
                    <h3 className="mb-md"><TrendingUp size={20} style={{ verticalAlign: 'middle' }} /> Compliance Status</h3>
                    <div style={{ display: 'grid', gap: 'var(--space-sm)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="text-muted">Unallocated Students</span><span className={compliance?.unallocatedStudents > 0 ? 'text-error' : ''}>{compliance?.unallocatedStudents || 0}</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="text-muted">Ungraded Allocations</span><span className={compliance?.ungradedAllocations > 0 ? 'text-error' : ''}>{compliance?.ungradedAllocations || 0}</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="text-muted">Missing Evaluations</span><span className={compliance?.missingEvaluations > 0 ? 'text-error' : ''}>{compliance?.missingEvaluations || 0}</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="text-muted">Stations w/o Faculty</span><span className={compliance?.stationsWithoutFaculty > 0 ? 'text-error' : ''}>{compliance?.stationsWithoutFaculty || 0}</span></div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Reports;

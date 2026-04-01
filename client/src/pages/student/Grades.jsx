import { useState, useEffect } from 'react';
import { studentAPI } from '../../api/axios';
import toast from 'react-hot-toast';
import { SkeletonDashboard } from '../../components/ui/Skeleton';
import AnimatedNumber from '../../components/ui/AnimatedNumber';

function StudentGrades() {
    const [grades, setGrades] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchGrades(); }, []);

    const fetchGrades = async () => {
        try {
            const res = await studentAPI.getGrades();
            setGrades(res.data.grades);
        } catch (error) {
            toast.error('Failed to load grades');
        } finally {
            setLoading(false);
        }
    };

    const totalCredits = grades.reduce((sum, g) => sum + g.creditsEarned, 0);

    if (loading) return null;

    return (
        <div>
            <div className="page-header">
                <h1>Grades & Credits</h1>
                <p>View your PS grades and earned credits</p>
            </div>

            <div className="stat-card stat-card-dark mb-lg" style={{ maxWidth: 320 }}>
                <div className="stat-content" style={{ textAlign: 'center' }}>
                    <div className="stat-value"><AnimatedNumber value={totalCredits} /></div>
                    <div className="stat-label">Total Credits Earned</div>
                </div>
            </div>

            {grades.length === 0 ? (
                <div className="card"><div className="empty-state"><p>No grades published yet</p></div></div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead><tr><th>Program</th><th>Station</th><th>Type</th><th>Grade</th><th>Points</th><th>Credits</th></tr></thead>
                        <tbody>
                            {grades.map(grade => (
                                <tr key={grade.id}>
                                    <td><strong>{grade.allocation?.opportunity?.title || 'N/A'}</strong></td>
                                    <td>{grade.allocation?.station?.name}</td>
                                    <td><span className="badge badge-primary">{grade.allocation?.type}</span></td>
                                    <td><span className="badge badge-success" style={{ fontSize: '1rem' }}>{grade.letterGrade}</span></td>
                                    <td>{grade.gradePoints.toFixed(1)}</td>
                                    <td>{grade.creditsEarned}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default StudentGrades;


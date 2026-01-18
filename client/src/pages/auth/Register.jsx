import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';

function Register() {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        role: 'STUDENT',
        name: '',
        // Student fields
        rollNumber: '',
        department: '',
        cgpa: '',
        semester: '',
        yearOfStudy: '',
        // Faculty fields
        employeeId: '',
        designation: '',
    });
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            const user = await register(formData);
            toast.success('Registration successful!');

            const redirects = {
                STUDENT: '/student',
                FACULTY: '/faculty',
                STATION_MENTOR: '/station',
            };
            navigate(redirects[user.role] || '/');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container" style={{ maxWidth: 520 }}>
                <div className="auth-card">
                    <div className="auth-logo">
                        <GraduationCap size={48} style={{ color: 'var(--color-primary)' }} />
                        <h1>PS Portal</h1>
                        <p>Create your account</p>
                    </div>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">I am a</label>
                            <select
                                name="role"
                                className="form-select"
                                value={formData.role}
                                onChange={handleChange}
                            >
                                <option value="STUDENT">Student</option>
                                <option value="FACULTY">Faculty</option>
                                <option value="STATION_MENTOR">Station/Company Mentor</option>
                            </select>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                            <div className="form-group">
                                <label className="form-label">Full Name</label>
                                <input
                                    name="name"
                                    type="text"
                                    className="form-input"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email</label>
                                <input
                                    name="email"
                                    type="email"
                                    className="form-input"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        {formData.role === 'STUDENT' && (
                            <>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                    <div className="form-group">
                                        <label className="form-label">Roll Number</label>
                                        <input
                                            name="rollNumber"
                                            type="text"
                                            className="form-input"
                                            value={formData.rollNumber}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Department</label>
                                        <input
                                            name="department"
                                            type="text"
                                            className="form-input"
                                            value={formData.department}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                                    <div className="form-group">
                                        <label className="form-label">CGPA</label>
                                        <input
                                            name="cgpa"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max="10"
                                            className="form-input"
                                            value={formData.cgpa}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Semester</label>
                                        <input
                                            name="semester"
                                            type="number"
                                            min="1"
                                            max="8"
                                            className="form-input"
                                            value={formData.semester}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Year</label>
                                        <input
                                            name="yearOfStudy"
                                            type="number"
                                            min="1"
                                            max="4"
                                            className="form-input"
                                            value={formData.yearOfStudy}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        {formData.role === 'FACULTY' && (
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                <div className="form-group">
                                    <label className="form-label">Employee ID</label>
                                    <input
                                        name="employeeId"
                                        type="text"
                                        className="form-input"
                                        value={formData.employeeId}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Department</label>
                                    <input
                                        name="department"
                                        type="text"
                                        className="form-input"
                                        value={formData.department}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        {formData.role === 'STATION_MENTOR' && (
                            <>
                                <div className="form-group">
                                    <label className="form-label">Station/Company Name</label>
                                    <input
                                        name="stationName"
                                        type="text"
                                        className="form-input"
                                        value={formData.stationName || ''}
                                        onChange={handleChange}
                                        placeholder="e.g., Google India"
                                        required
                                    />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                    <div className="form-group">
                                        <label className="form-label">Location</label>
                                        <input
                                            name="stationLocation"
                                            type="text"
                                            className="form-input"
                                            value={formData.stationLocation || ''}
                                            onChange={handleChange}
                                            placeholder="e.g., Bangalore, Karnataka"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Industry</label>
                                        <input
                                            name="stationIndustry"
                                            type="text"
                                            className="form-input"
                                            value={formData.stationIndustry || ''}
                                            onChange={handleChange}
                                            placeholder="e.g., Information Technology"
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Your Designation</label>
                                    <input
                                        name="designation"
                                        type="text"
                                        className="form-input"
                                        value={formData.designation || ''}
                                        onChange={handleChange}
                                        placeholder="e.g., HR Manager"
                                        required
                                    />
                                </div>
                            </>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <input
                                    name="password"
                                    type="password"
                                    className="form-input"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    minLength={6}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Confirm Password</label>
                                <input
                                    name="confirmPassword"
                                    type="password"
                                    className="form-input"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-lg w-full"
                            disabled={loading}
                        >
                            {loading ? 'Creating account...' : 'Create Account'}
                        </button>
                    </form>

                    <div className="auth-footer">
                        <p>Already have an account? <Link to="/login">Sign in</Link></p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Register;

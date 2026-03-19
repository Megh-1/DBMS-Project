import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, GraduationCap, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AnimatedPage, FadeUp } from '../../components/ui/Motion';
import toast from 'react-hot-toast';

const roleOptions = [
    {
        value: 'STUDENT',
        label: 'Student',
        description: 'Apply, track, and manage PS outcomes.',
        icon: GraduationCap,
    },
    {
        value: 'FACULTY',
        label: 'Faculty',
        description: 'Review students and supervise progress.',
        icon: UserRound,
    },
    {
        value: 'STATION_MENTOR',
        label: 'Station Mentor',
        description: 'Run openings and monitor active students.',
        icon: Building2,
    },
];

function Register() {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        role: 'STUDENT',
        name: '',
        rollNumber: '',
        department: '',
        cgpa: '',
        semester: '',
        yearOfStudy: '',
        employeeId: '',
        designation: '',
        stationName: '',
        stationLocation: '',
        stationIndustry: '',
    });
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (event) => {
        setFormData({ ...formData, [event.target.name]: event.target.value });
    };

    const handleRoleChange = (role) => {
        setFormData((prev) => ({ ...prev, role }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            const user = await register(formData);
            toast.success('Registration successful.');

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
        <AnimatedPage className="auth-page">
            <div className="auth-shell auth-shell-register">
                <FadeUp className="auth-showcase" delay={0.04}>
                    <div className="auth-showcase-badge">
                        <Sparkles size={14} />
                        Create a modern role-aware workspace
                    </div>
                    <h1>Start with the role you actually need.</h1>
                    <p>
                        Registration adapts to students, faculty, and station mentors so the portal
                        can surface the right actions from day one.
                    </p>

                    <div className="auth-highlight-list">
                        <div className="auth-highlight-card">
                            <span className="auth-highlight-icon"><ShieldCheck size={18} /></span>
                            <div>
                                <strong>Role-specific setup</strong>
                                <p>Only collect the details required for the selected workspace.</p>
                            </div>
                        </div>
                        <div className="auth-highlight-card">
                            <span className="auth-highlight-icon"><GraduationCap size={18} /></span>
                            <div>
                                <strong>Academic-ready</strong>
                                <p>Student records map directly to profile, eligibility, and grades.</p>
                            </div>
                        </div>
                        <div className="auth-highlight-card">
                            <span className="auth-highlight-icon"><Building2 size={18} /></span>
                            <div>
                                <strong>Station-first operations</strong>
                                <p>Mentors can step into live openings and applications without extra friction.</p>
                            </div>
                        </div>
                    </div>
                </FadeUp>

                <FadeUp className="auth-panel" delay={0.1}>
                    <div className="auth-panel-top">
                        <div className="auth-brand-block">
                            <span className="auth-brand-mark">
                                <GraduationCap size={18} />
                            </span>
                            <div>
                                <strong>PS Portal</strong>
                                <small>Create your access</small>
                            </div>
                        </div>
                        <Link to="/" className="auth-back-link">Back to overview</Link>
                    </div>

                    <div className="auth-form-header">
                        <h2>Create Account</h2>
                        <p>Choose a role, add the required details, and step into the redesigned portal.</p>
                    </div>

                    <form className="auth-form auth-form-register" onSubmit={handleSubmit}>
                        <div className="role-selector">
                            {roleOptions.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    className={`role-option ${formData.role === option.value ? 'active' : ''}`}
                                    onClick={() => handleRoleChange(option.value)}
                                >
                                    <span className="role-option-icon">
                                        <option.icon size={18} />
                                    </span>
                                    <div>
                                        <strong>{option.label}</strong>
                                        <span>{option.description}</span>
                                    </div>
                                </button>
                            ))}
                        </div>

                        <div className="form-grid form-grid-2">
                            <div className="auth-form-group">
                                <label htmlFor="name">Full name</label>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    className="form-input"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="auth-form-group">
                                <label htmlFor="email">Email</label>
                                <input
                                    id="email"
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
                            <div className="role-fields">
                                <div className="form-grid form-grid-2">
                                    <div className="auth-form-group">
                                        <label htmlFor="rollNumber">Roll number</label>
                                        <input
                                            id="rollNumber"
                                            name="rollNumber"
                                            type="text"
                                            className="form-input"
                                            value={formData.rollNumber}
                                            onChange={handleChange}
                                            placeholder="2021A7PS0123G"
                                            required
                                        />
                                    </div>
                                    <div className="auth-form-group">
                                        <label htmlFor="department">Department</label>
                                        <input
                                            id="department"
                                            name="department"
                                            type="text"
                                            className="form-input"
                                            value={formData.department}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-grid form-grid-3">
                                    <div className="auth-form-group">
                                        <label htmlFor="cgpa">CGPA</label>
                                        <input
                                            id="cgpa"
                                            name="cgpa"
                                            type="number"
                                            min="0"
                                            max="10"
                                            step="0.01"
                                            className="form-input"
                                            value={formData.cgpa}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="auth-form-group">
                                        <label htmlFor="semester">Semester</label>
                                        <input
                                            id="semester"
                                            name="semester"
                                            type="number"
                                            min="1"
                                            className="form-input"
                                            value={formData.semester}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="auth-form-group">
                                        <label htmlFor="yearOfStudy">Year of study</label>
                                        <input
                                            id="yearOfStudy"
                                            name="yearOfStudy"
                                            type="number"
                                            min="1"
                                            className="form-input"
                                            value={formData.yearOfStudy}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {formData.role === 'FACULTY' && (
                            <div className="role-fields">
                                <div className="form-grid form-grid-3">
                                    <div className="auth-form-group">
                                        <label htmlFor="employeeId">Employee ID</label>
                                        <input
                                            id="employeeId"
                                            name="employeeId"
                                            type="text"
                                            className="form-input"
                                            value={formData.employeeId}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div className="auth-form-group">
                                        <label htmlFor="department">Department</label>
                                        <input
                                            id="facultyDepartment"
                                            name="department"
                                            type="text"
                                            className="form-input"
                                            value={formData.department}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div className="auth-form-group">
                                        <label htmlFor="designation">Designation</label>
                                        <input
                                            id="designation"
                                            name="designation"
                                            type="text"
                                            className="form-input"
                                            value={formData.designation}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {formData.role === 'STATION_MENTOR' && (
                            <div className="role-fields">
                                <div className="auth-form-group">
                                    <label htmlFor="stationName">Station or company</label>
                                    <input
                                        id="stationName"
                                        name="stationName"
                                        type="text"
                                        className="form-input"
                                        value={formData.stationName}
                                        onChange={handleChange}
                                        placeholder="Google India"
                                        required
                                    />
                                </div>

                                <div className="form-grid form-grid-2">
                                    <div className="auth-form-group">
                                        <label htmlFor="stationLocation">Location</label>
                                        <input
                                            id="stationLocation"
                                            name="stationLocation"
                                            type="text"
                                            className="form-input"
                                            value={formData.stationLocation}
                                            onChange={handleChange}
                                            placeholder="Bengaluru, Karnataka"
                                            required
                                        />
                                    </div>
                                    <div className="auth-form-group">
                                        <label htmlFor="stationIndustry">Industry</label>
                                        <input
                                            id="stationIndustry"
                                            name="stationIndustry"
                                            type="text"
                                            className="form-input"
                                            value={formData.stationIndustry}
                                            onChange={handleChange}
                                            placeholder="Information Technology"
                                        />
                                    </div>
                                </div>

                                <div className="auth-form-group">
                                    <label htmlFor="stationDesignation">Designation</label>
                                    <input
                                        id="stationDesignation"
                                        name="designation"
                                        type="text"
                                        className="form-input"
                                        value={formData.designation}
                                        onChange={handleChange}
                                        placeholder="Senior Program Mentor"
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        <div className="form-grid form-grid-2">
                            <div className="auth-form-group">
                                <label htmlFor="password">Password</label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    className="form-input"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    minLength={6}
                                />
                            </div>
                            <div className="auth-form-group">
                                <label htmlFor="confirmPassword">Confirm password</label>
                                <input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type="password"
                                    className="form-input"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
                            {loading ? 'Creating account...' : 'Create account'}
                        </button>
                    </form>

                    <div className="auth-footer">
                        <p>
                            Already have an account? <Link to="/login">Sign in</Link>
                        </p>
                    </div>
                </FadeUp>
            </div>
        </AnimatedPage>
    );
}

export default Register;

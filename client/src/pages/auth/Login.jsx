import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    ArrowRight,
    BadgeCheck,
    Eye,
    EyeOff,
    GraduationCap,
    ShieldCheck,
    Sparkles,
    Workflow,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AnimatedPage, FadeUp } from '../../components/ui/Motion';
import toast from 'react-hot-toast';

const highlights = [
    { icon: Workflow, title: 'One workflow', description: 'Applications, reviews, and allocations stay connected.' },
    { icon: ShieldCheck, title: 'Role-aware access', description: 'Student, faculty, station, and admin surfaces stay distinct.' },
    { icon: BadgeCheck, title: 'Operational clarity', description: 'Deadlines and next actions are always visible.' },
];

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);

        try {
            const user = await login(email, password);
            toast.success('Welcome back.');

            const redirects = {
                STUDENT: '/student',
                FACULTY: '/faculty',
                STATION_MENTOR: '/station',
                ADMIN: '/admin',
            };
            navigate(redirects[user.role] || '/');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatedPage className="auth-page">
            <div className="auth-shell">
                <FadeUp className="auth-showcase" delay={0.04}>
                    <div className="auth-showcase-badge">
                        <Sparkles size={14} />
                        Modern practice school workspace
                    </div>
                    <h1>Sign in to the new PS Portal experience.</h1>
                    <p>
                        Dark theme, cleaner hierarchy, and a faster way to move through the academic
                        and internship workflow.
                    </p>

                    <div className="auth-highlight-list">
                        {highlights.map((item) => (
                            <div key={item.title} className="auth-highlight-card">
                                <span className="auth-highlight-icon">
                                    <item.icon size={18} />
                                </span>
                                <div>
                                    <strong>{item.title}</strong>
                                    <p>{item.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="auth-demo-box">
                        <div className="auth-demo-header">
                            <GraduationCap size={16} />
                            <span>Demo credentials</span>
                        </div>
                        <div className="auth-demo-grid">
                            <span>Admin</span>
                            <span>admin@college.edu / admin123</span>
                            <span>Admin</span>
                            <span>coordinator@college.edu / admin123</span>
                            <span>Faculty</span>
                            <span>faculty@college.edu / faculty123</span>
                            <span>Faculty</span>
                            <span>faculty2@college.edu / faculty123</span>
                            <span>Student</span>
                            <span>student@college.edu / student123</span>
                            <span>Student</span>
                            <span>student2@college.edu / student123</span>
                            <span>Student</span>
                            <span>student3@college.edu / student123</span>
                            <span>Station Mentor</span>
                            <span>mentor@techcorp.example.com / mentor123</span>
                            <span>Station Mentor</span>
                            <span>mentor@dataforge.example.com / mentor123</span>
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
                                <small>Dark operations console</small>
                            </div>
                        </div>
                        <Link to="/" className="auth-back-link">Back to overview</Link>
                    </div>

                    <div className="auth-form-header">
                        <h2>Sign In</h2>
                        <p>Use your institutional account to continue into your role workspace.</p>
                    </div>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="auth-form-group">
                            <label htmlFor="email">Email</label>
                            <input
                                id="email"
                                type="email"
                                className="form-input"
                                placeholder="you@college.edu"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                required
                            />
                        </div>

                        <div className="auth-form-group">
                            <label htmlFor="password">Password</label>
                            <div className="auth-input-wrap">
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    className="form-input"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    className="auth-toggle-pass"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
                            {loading ? 'Signing in...' : 'Sign in'}
                            {!loading && <ArrowRight size={16} />}
                        </button>
                    </form>

                    <div className="auth-footer">
                        <p>
                            Don&apos;t have an account? <Link to="/register">Create one</Link>
                        </p>
                    </div>
                </FadeUp>
            </div>
        </AnimatedPage>
    );
}

export default Login;

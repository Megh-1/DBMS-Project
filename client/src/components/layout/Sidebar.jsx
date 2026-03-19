import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    Home,
    User,
    Briefcase,
    FileText,
    Award,
    Building2,
    Users,
    ClipboardCheck,
    Calendar,
    BarChart3,
    UserCheck,
    LogOut,
    GraduationCap,
    Sparkles,
} from 'lucide-react';

const roleMeta = {
    STUDENT: {
        label: 'Student Workspace',
        description: 'Applications, grades, and final allocations in one flow.',
    },
    FACULTY: {
        label: 'Faculty Workspace',
        description: 'Track students, stations, and pending evaluations.',
    },
    STATION_MENTOR: {
        label: 'Station Workspace',
        description: 'Manage openings, applications, and active student cohorts.',
    },
    ADMIN: {
        label: 'Admin Workspace',
        description: 'Timelines, approvals, reporting, and allocation control.',
    },
};

function Sidebar({ isOpen, onClose }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getNavItems = () => {
        switch (user?.role) {
            case 'STUDENT':
                return [
                    { path: '/student', icon: Home, label: 'Dashboard', exact: true },
                    { path: '/student/profile', icon: User, label: 'Profile' },
                    { path: '/student/opportunities', icon: Briefcase, label: 'Opportunities' },
                    { path: '/student/applications', icon: FileText, label: 'Applications' },
                    { path: '/student/allocations', icon: Building2, label: 'Allocations' },
                    { path: '/student/grades', icon: Award, label: 'Grades' },
                ];
            case 'FACULTY':
                return [
                    { path: '/faculty', icon: Home, label: 'Dashboard', exact: true },
                    { path: '/faculty/stations', icon: Building2, label: 'Stations' },
                    { path: '/faculty/students', icon: Users, label: 'Students' },
                    { path: '/faculty/evaluations', icon: ClipboardCheck, label: 'Evaluations' },
                ];
            case 'STATION_MENTOR':
                return [
                    { path: '/station', icon: Home, label: 'Dashboard', exact: true },
                    { path: '/station/profile', icon: Building2, label: 'Profile' },
                    { path: '/station/opportunities', icon: Briefcase, label: 'Opportunities' },
                    { path: '/station/applications', icon: FileText, label: 'Applications' },
                    { path: '/station/students', icon: Users, label: 'Students' },
                ];
            case 'ADMIN':
                return [
                    { path: '/admin', icon: Home, label: 'Dashboard', exact: true },
                    { path: '/admin/timelines', icon: Calendar, label: 'Timelines' },
                    { path: '/admin/stations', icon: Building2, label: 'Stations' },
                    { path: '/admin/faculty', icon: UserCheck, label: 'Faculty' },
                    { path: '/admin/allocations', icon: Users, label: 'Allocations' },
                    { path: '/admin/grading', icon: Award, label: 'Grading' },
                    { path: '/admin/reports', icon: BarChart3, label: 'Reports' },
                ];
            default:
                return [];
        }
    };

    const navItems = getNavItems();
    const userName = user?.profile?.name || user?.email?.split('@')[0] || 'Portal User';
    const userEmail = user?.email || 'portal@college.edu';
    const homePath = navItems[0]?.path || '/';
    const currentRole = roleMeta[user?.role] || roleMeta.STUDENT;

    return (
        <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
            <div className="sidebar-header">
                <NavLink to={homePath} className="sidebar-brand" onClick={onClose} aria-label="Go to dashboard">
                    <span className="sidebar-logo">
                        <GraduationCap size={22} />
                    </span>
                    <span className="sidebar-brand-copy">
                        <strong>PS Portal</strong>
                        <small>Dark operations console</small>
                    </span>
                </NavLink>

                <div className="sidebar-role-card">
                    <div className="sidebar-role-badge">
                        <Sparkles size={14} />
                        <span>Live workspace</span>
                    </div>
                    <strong>{currentRole.label}</strong>
                    <p>{currentRole.description}</p>
                </div>
            </div>

            <nav className="sidebar-nav">
                <div className="nav-section">
                    <div className="nav-section-title">
                        <span>Navigation</span>
                        <p>Switch across the full PS workflow.</p>
                    </div>

                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.exact}
                            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                            onClick={onClose}
                        >
                            <span className="nav-link-icon">
                                <item.icon size={18} />
                            </span>
                            <span className="nav-link-copy">
                                <strong>{item.label}</strong>
                                <small>{item.exact ? 'Overview' : 'Workspace view'}</small>
                            </span>
                        </NavLink>
                    ))}
                </div>
            </nav>

            <div className="sidebar-footer">
                <div className="sidebar-user-card">
                    <div className="user-avatar" aria-hidden="true">
                        {userName.charAt(0).toUpperCase()}
                    </div>
                    <div className="user-details">
                        <strong className="user-name">{userName}</strong>
                        <span className="user-role">{userEmail}</span>
                    </div>
                </div>

                <button className="btn btn-secondary sidebar-logout" onClick={handleLogout}>
                    <LogOut size={16} />
                    <span>Log out</span>
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;

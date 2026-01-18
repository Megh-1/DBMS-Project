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
    Settings,
    BarChart3,
    UserCheck,
    LogOut,
    GraduationCap,
} from 'lucide-react';

function Sidebar({ isOpen, onClose }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Get navigation items based on role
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
                    { path: '/faculty/stations', icon: Building2, label: 'My Stations' },
                    { path: '/faculty/students', icon: Users, label: 'Students' },
                    { path: '/faculty/evaluations', icon: ClipboardCheck, label: 'Evaluations' },
                ];
            case 'STATION_MENTOR':
                return [
                    { path: '/station', icon: Home, label: 'Dashboard', exact: true },
                    { path: '/station/profile', icon: Building2, label: 'Station Profile' },
                    { path: '/station/opportunities', icon: Briefcase, label: 'Opportunities' },
                    { path: '/station/applications', icon: FileText, label: 'Applications' },
                    { path: '/station/students', icon: Users, label: 'Students' },
                ];
            case 'ADMIN':
                return [
                    { path: '/admin', icon: Home, label: 'Dashboard', exact: true },
                    { path: '/admin/timelines', icon: Calendar, label: 'Timelines' },
                    { path: '/admin/stations', icon: Building2, label: 'Stations' },
                    { path: '/admin/faculty', icon: UserCheck, label: 'Faculty Assignment' },
                    { path: '/admin/allocations', icon: Users, label: 'Allocations' },
                    { path: '/admin/grading', icon: Award, label: 'Grading' },
                    { path: '/admin/reports', icon: BarChart3, label: 'Reports' },
                ];
            default:
                return [];
        }
    };

    const navItems = getNavItems();
    const profileName = user?.profile?.name || user?.email?.split('@')[0] || 'User';

    const getRoleLabel = (role) => {
        const labels = {
            STUDENT: 'Student',
            FACULTY: 'Faculty',
            STATION_MENTOR: 'Station Mentor',
            ADMIN: 'Administrator',
        };
        return labels[role] || role;
    };

    return (
        <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <GraduationCap size={28} />
                    <span>PS Portal</span>
                </div>
            </div>

            <nav className="sidebar-nav">
                <div className="nav-section">
                    <span className="nav-section-title">Menu</span>
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.exact}
                            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                            onClick={onClose}
                        >
                            <item.icon size={20} />
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </div>
            </nav>

            <div className="sidebar-footer">
                <div className="user-info">
                    <div className="user-avatar">
                        {profileName.charAt(0).toUpperCase()}
                    </div>
                    <div className="user-details">
                        <div className="user-name">{profileName}</div>
                        <div className="user-role">{getRoleLabel(user?.role)}</div>
                    </div>
                </div>
                <button className="btn btn-ghost w-full mt-sm" onClick={handleLogout}>
                    <LogOut size={18} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, CalendarRange, ChevronRight, Command, Menu, Search, Sparkles, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { notificationAPI } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const segmentLabels = {
    student: 'Student',
    faculty: 'Faculty',
    station: 'Station',
    admin: 'Admin',
    profile: 'Profile',
    opportunities: 'Opportunities',
    applications: 'Applications',
    allocations: 'Allocations',
    grades: 'Grades',
    timelines: 'Timelines',
    stations: 'Stations',
    reports: 'Reports',
    evaluations: 'Evaluations',
    students: 'Students',
    grading: 'Grading',
};

function Navbar({ onMenuClick }) {
    const { user } = useAuth();
    const location = useLocation();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showNotifications, setShowNotifications] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const dropdownRef = useRef(null);

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchUnreadCount, 30000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (!showNotifications) {
            return undefined;
        }

        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowNotifications(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showNotifications]);

    const fetchNotifications = async () => {
        try {
            const [notifRes, countRes] = await Promise.all([
                notificationAPI.getNotifications({ limit: 10 }),
                notificationAPI.getUnreadCount(),
            ]);
            setNotifications(notifRes.data.notifications);
            setUnreadCount(countRes.data.count);
        } catch (error) {
            console.error('Failed to fetch notifications');
        }
    };

    const fetchUnreadCount = async () => {
        try {
            const res = await notificationAPI.getUnreadCount();
            setUnreadCount(res.data.count);
        } catch (error) {
            // Silent fail
        }
    };

    const markAsRead = async (id) => {
        try {
            await notificationAPI.markAsRead(id);
            setNotifications((prev) => prev.map((item) => (
                item.id === id ? { ...item, isRead: true } : item
            )));
            setUnreadCount((prev) => Math.max(0, prev - 1));
        } catch (error) {
            // Silent fail
        }
    };

    const markAllAsRead = async () => {
        try {
            await notificationAPI.markAllAsRead();
            setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
            setUnreadCount(0);
        } catch (error) {
            // Silent fail
        }
    };

    const breadcrumbs = useMemo(() => location.pathname
        .split('/')
        .filter(Boolean)
        .map((segment) => segmentLabels[segment] || segment.replace(/-/g, ' ')), [location.pathname]);

    const userName = user?.profile?.name || user?.email?.split('@')[0] || 'Portal User';
    const avatarInitials = userName
        .split(' ')
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
    const roleLabel = breadcrumbs[0] || 'Workspace';
    const currentDate = new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });

    return (
        <nav className="navbar">
            <div className="navbar-breadcrumbs-wrap">
                <button className="btn btn-ghost mobile-menu-btn" onClick={onMenuClick} aria-label="Open navigation">
                    <Menu size={20} />
                </button>

                <div className="navbar-copy">
                    <div className="navbar-kicker">
                        <span className="navbar-role-pill">{roleLabel}</span>
                        <span className="navbar-date-pill">
                            <CalendarRange size={14} />
                            {currentDate}
                        </span>
                    </div>
                    <div className="navbar-breadcrumbs">
                        {breadcrumbs.map((crumb, index) => (
                            <div key={`${crumb}-${index}`} className="navbar-breadcrumb">
                                {index > 0 && <ChevronRight size={14} />}
                                <span>{crumb}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="navbar-search">
                <Search size={16} />
                <input
                    type="text"
                    placeholder="Search stations, students, reports"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    aria-label="Global search"
                />
                <span className="navbar-search-shortcut">
                    <Command size={12} />
                    K
                </span>
            </div>

            <div className="navbar-actions">
                <div className="navbar-pulse">
                    <Sparkles size={14} />
                    <span>System synced</span>
                </div>

                <div className="notification-wrapper" ref={dropdownRef}>
                    <button
                        className="notification-btn"
                        onClick={() => setShowNotifications((prev) => !prev)}
                        aria-label="Open notifications"
                    >
                        <Bell size={18} />
                        {unreadCount > 0 && (
                            <span className="notification-badge">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>

                    <AnimatePresence>
                        {showNotifications && (
                            <motion.div
                                className="notification-dropdown"
                                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <div className="notification-dropdown-header">
                                    <div>
                                        <strong>Notifications</strong>
                                        <p>{unreadCount} unread updates</p>
                                    </div>
                                    <div className="notification-dropdown-actions">
                                        {unreadCount > 0 && (
                                            <button className="btn btn-ghost btn-sm" onClick={markAllAsRead}>
                                                Mark all read
                                            </button>
                                        )}
                                        <button className="btn btn-ghost btn-sm" onClick={() => setShowNotifications(false)}>
                                            <X size={16} />
                                        </button>
                                    </div>
                                </div>

                                {notifications.length === 0 ? (
                                    <div className="notification-empty">No notifications yet</div>
                                ) : (
                                    notifications.map((notification) => (
                                        <button
                                            key={notification.id}
                                            type="button"
                                            className={`notification-row${notification.isRead ? '' : ' unread'}`}
                                            onClick={() => !notification.isRead && markAsRead(notification.id)}
                                        >
                                            <div className="notification-dot" />
                                            <div className="notification-copy">
                                                <strong>{notification.title}</strong>
                                                <p>{notification.message}</p>
                                                <span>{new Date(notification.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </button>
                                    ))
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div className="navbar-profile">
                    <div className="navbar-profile-copy">
                        <strong>{userName}</strong>
                        <span>{user?.email}</span>
                    </div>
                    <div className="navbar-avatar">{avatarInitials || 'PS'}</div>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;

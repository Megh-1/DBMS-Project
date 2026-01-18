import { useState, useEffect } from 'react';
import { Menu, Bell, X } from 'lucide-react';
import { notificationAPI } from '../../api/axios';

function Navbar({ onMenuClick }) {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showNotifications, setShowNotifications] = useState(false);

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchUnreadCount, 30000);
        return () => clearInterval(interval);
    }, []);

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
            setNotifications(prev =>
                prev.map(n => n.id === id ? { ...n, isRead: true } : n)
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            // Silent fail
        }
    };

    const markAllAsRead = async () => {
        try {
            await notificationAPI.markAllAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (error) {
            // Silent fail
        }
    };

    const getTypeColor = (type) => {
        const colors = {
            SUCCESS: 'var(--color-success)',
            WARNING: 'var(--color-warning)',
            ERROR: 'var(--color-error)',
            INFO: 'var(--color-info)',
        };
        return colors[type] || colors.INFO;
    };

    return (
        <nav className="navbar" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 'var(--space-lg)',
            padding: 'var(--space-md) 0',
        }}>
            <button
                className="btn btn-ghost mobile-menu-btn"
                onClick={onMenuClick}
                style={{ display: 'none' }}
            >
                <Menu size={24} />
            </button>

            <div style={{ flex: 1 }} />

            <div style={{ position: 'relative' }}>
                <button
                    className="btn btn-ghost"
                    onClick={() => setShowNotifications(!showNotifications)}
                    style={{ position: 'relative' }}
                >
                    <Bell size={20} />
                    {unreadCount > 0 && (
                        <span style={{
                            position: 'absolute',
                            top: 4,
                            right: 4,
                            background: 'var(--color-error)',
                            color: 'white',
                            fontSize: '10px',
                            fontWeight: 600,
                            borderRadius: '50%',
                            width: 16,
                            height: 16,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}>
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </button>

                {showNotifications && (
                    <div style={{
                        position: 'absolute',
                        right: 0,
                        top: '100%',
                        marginTop: 8,
                        width: 360,
                        maxHeight: 400,
                        overflowY: 'auto',
                        background: 'var(--color-surface)',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-lg)',
                        boxShadow: 'var(--shadow-xl)',
                        zIndex: 100,
                    }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: 'var(--space-md)',
                            borderBottom: '1px solid var(--color-border)',
                        }}>
                            <span style={{ fontWeight: 600 }}>Notifications</span>
                            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                                {unreadCount > 0 && (
                                    <button
                                        className="btn btn-sm btn-ghost"
                                        onClick={markAllAsRead}
                                    >
                                        Mark all read
                                    </button>
                                )}
                                <button
                                    className="btn btn-sm btn-ghost"
                                    onClick={() => setShowNotifications(false)}
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        </div>

                        {notifications.length === 0 ? (
                            <div style={{
                                padding: 'var(--space-xl)',
                                textAlign: 'center',
                                color: 'var(--color-text-muted)',
                            }}>
                                No notifications yet
                            </div>
                        ) : (
                            notifications.map(notif => (
                                <div
                                    key={notif.id}
                                    onClick={() => !notif.isRead && markAsRead(notif.id)}
                                    style={{
                                        padding: 'var(--space-md)',
                                        borderBottom: '1px solid var(--color-border)',
                                        cursor: 'pointer',
                                        background: notif.isRead ? 'transparent' : 'var(--color-primary-glow)',
                                        transition: 'background var(--transition-fast)',
                                    }}
                                >
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: 'var(--space-sm)',
                                    }}>
                                        <div style={{
                                            width: 8,
                                            height: 8,
                                            borderRadius: '50%',
                                            background: getTypeColor(notif.type),
                                            marginTop: 6,
                                            flexShrink: 0,
                                        }} />
                                        <div>
                                            <div style={{ fontWeight: 500, fontSize: 'var(--font-size-sm)' }}>
                                                {notif.title}
                                            </div>
                                            <div style={{
                                                fontSize: 'var(--font-size-xs)',
                                                color: 'var(--color-text-muted)',
                                                marginTop: 2,
                                            }}>
                                                {notif.message}
                                            </div>
                                            <div style={{
                                                fontSize: 'var(--font-size-xs)',
                                                color: 'var(--color-text-muted)',
                                                marginTop: 4,
                                            }}>
                                                {new Date(notif.createdAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>

            <style>{`
        @media (max-width: 768px) {
          .mobile-menu-btn {
            display: flex !important;
          }
        }
      `}</style>
        </nav>
    );
}

export default Navbar;

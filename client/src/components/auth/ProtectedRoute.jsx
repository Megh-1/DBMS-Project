import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function ProtectedRoute({ children, roles }) {
    const { user, isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div className="loading-spinner" style={{ height: '100vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (roles && !roles.includes(user?.role)) {
        // Redirect to appropriate dashboard based on role
        const roleRedirects = {
            STUDENT: '/student',
            FACULTY: '/faculty',
            STATION_MENTOR: '/station',
            ADMIN: '/admin',
        };
        return <Navigate to={roleRedirects[user?.role] || '/login'} replace />;
    }

    return children;
}

export default ProtectedRoute;

/**
 * Role-Based Access Control Middleware
 * Restricts access based on user roles
 */

const ROLES = {
    ADMIN: 'ADMIN',
    FACULTY: 'FACULTY',
    STUDENT: 'STUDENT',
    STATION_MENTOR: 'STATION_MENTOR',
};

/**
 * Middleware to check if user has one of the allowed roles
 * @param  {...string} allowedRoles - Roles that can access the route
 */
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Authentication required.' });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'Access denied. Insufficient permissions.',
                requiredRoles: allowedRoles,
                yourRole: req.user.role,
            });
        }

        next();
    };
};

/**
 * Middleware to check if user is the owner of the resource or admin
 * @param {Function} getOwnerId - Function to extract owner ID from request
 */
const authorizeOwnerOrAdmin = (getOwnerId) => {
    return async (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Authentication required.' });
        }

        // Admin can access any resource
        if (req.user.role === ROLES.ADMIN) {
            return next();
        }

        try {
            const ownerId = await getOwnerId(req);

            if (ownerId !== req.user.id) {
                return res.status(403).json({ error: 'Access denied. You can only access your own resources.' });
            }

            next();
        } catch (error) {
            next(error);
        }
    };
};

/**
 * Middleware shortcuts for common role checks
 */
const isAdmin = authorize(ROLES.ADMIN);
const isFaculty = authorize(ROLES.FACULTY, ROLES.ADMIN);
const isStudent = authorize(ROLES.STUDENT);
const isStationMentor = authorize(ROLES.STATION_MENTOR, ROLES.ADMIN);

module.exports = {
    ROLES,
    authorize,
    authorizeOwnerOrAdmin,
    isAdmin,
    isFaculty,
    isStudent,
    isStationMentor,
};

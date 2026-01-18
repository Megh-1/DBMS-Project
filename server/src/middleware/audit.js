const prisma = require('../config/database');

/**
 * Audit logging middleware
 * Logs all requests that modify data
 */
const auditMiddleware = async (req, res, next) => {
    // Store original end function
    const originalEnd = res.end;

    // Only log write operations
    const writeMethodsWorth = ['POST', 'PUT', 'PATCH', 'DELETE'];

    if (!writeMethodsWorth.includes(req.method)) {
        return next();
    }

    // Override res.end to capture response
    res.end = async function (...args) {
        // Restore original end
        res.end = originalEnd;

        // Log only successful operations
        if (res.statusCode >= 200 && res.statusCode < 300) {
            try {
                await prisma.auditLog.create({
                    data: {
                        userId: req.user?.id || null,
                        action: `${req.method} ${req.originalUrl}`,
                        entityType: extractEntityType(req.originalUrl),
                        entityId: req.params?.id || null,
                        oldValues: null, // Could be enhanced to store old values
                        newValues: sanitizeBody(req.body),
                        ipAddress: req.ip || req.connection?.remoteAddress,
                    },
                });
            } catch (error) {
                console.error('Audit log error:', error);
            }
        }

        return res.end.apply(this, args);
    };

    next();
};

/**
 * Extract entity type from URL path
 */
function extractEntityType(url) {
    const parts = url.split('/').filter(Boolean);
    // Skip 'api' prefix
    return parts[1] || 'unknown';
}

/**
 * Sanitize request body for logging (remove sensitive data)
 */
function sanitizeBody(body) {
    if (!body) return null;

    const sensitive = ['password', 'passwordHash', 'token', 'secret'];
    const sanitized = { ...body };

    for (const key of sensitive) {
        if (sanitized[key]) {
            sanitized[key] = '[REDACTED]';
        }
    }

    return sanitized;
}

/**
 * Helper function to create manual audit log entries
 */
const createAuditLog = async (userId, action, entityType, entityId, oldValues, newValues, ipAddress) => {
    try {
        await prisma.auditLog.create({
            data: {
                userId,
                action,
                entityType,
                entityId,
                oldValues,
                newValues,
                ipAddress,
            },
        });
    } catch (error) {
        console.error('Failed to create audit log:', error);
    }
};

module.exports = {
    auditMiddleware,
    createAuditLog,
};

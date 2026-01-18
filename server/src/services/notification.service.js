const prisma = require('../config/database');

/**
 * Create a notification for a user
 */
const createNotification = async (userId, title, message, type = 'INFO') => {
    try {
        return await prisma.notification.create({
            data: {
                userId,
                title,
                message,
                type,
            },
        });
    } catch (error) {
        console.error('Failed to create notification:', error);
    }
};

/**
 * Create notifications for multiple users
 */
const createBulkNotifications = async (userIds, title, message, type = 'INFO') => {
    try {
        return await prisma.notification.createMany({
            data: userIds.map(userId => ({
                userId,
                title,
                message,
                type,
            })),
        });
    } catch (error) {
        console.error('Failed to create bulk notifications:', error);
    }
};

/**
 * Get user notifications
 */
const getUserNotifications = async (userId, limit = 20, unreadOnly = false) => {
    const where = { userId };
    if (unreadOnly) {
        where.isRead = false;
    }

    return prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
    });
};

/**
 * Mark notification as read
 */
const markAsRead = async (notificationId, userId) => {
    return prisma.notification.update({
        where: { id: notificationId, userId },
        data: { isRead: true },
    });
};

/**
 * Mark all notifications as read
 */
const markAllAsRead = async (userId) => {
    return prisma.notification.updateMany({
        where: { userId, isRead: false },
        data: { isRead: true },
    });
};

/**
 * Get unread count
 */
const getUnreadCount = async (userId) => {
    return prisma.notification.count({
        where: { userId, isRead: false },
    });
};

module.exports = {
    createNotification,
    createBulkNotifications,
    getUserNotifications,
    markAsRead,
    markAllAsRead,
    getUnreadCount,
};

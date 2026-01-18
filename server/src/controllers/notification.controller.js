const notificationService = require('../services/notification.service');

/**
 * Get user notifications
 */
const getNotifications = async (req, res, next) => {
    try {
        const { limit = 20, unreadOnly = false } = req.query;
        const notifications = await notificationService.getUserNotifications(
            req.user.id,
            parseInt(limit),
            unreadOnly === 'true'
        );
        res.json({ notifications });
    } catch (error) {
        next(error);
    }
};

/**
 * Get unread count
 */
const getUnreadCount = async (req, res, next) => {
    try {
        const count = await notificationService.getUnreadCount(req.user.id);
        res.json({ count });
    } catch (error) {
        next(error);
    }
};

/**
 * Mark notification as read
 */
const markAsRead = async (req, res, next) => {
    try {
        await notificationService.markAsRead(req.params.id, req.user.id);
        res.json({ message: 'Marked as read' });
    } catch (error) {
        next(error);
    }
};

/**
 * Mark all as read
 */
const markAllAsRead = async (req, res, next) => {
    try {
        await notificationService.markAllAsRead(req.user.id);
        res.json({ message: 'All notifications marked as read' });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete notification
 */
const deleteNotification = async (req, res, next) => {
    try {
        const prisma = require('../config/database');
        await prisma.notification.delete({
            where: { id: req.params.id, userId: req.user.id },
        });
        res.json({ message: 'Notification deleted' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
};

const express = require('express');
const { body, query, param } = require('express-validator');
const studentController = require('../controllers/student.controller');
const { validate } = require('../middleware/validation');
const { authenticate } = require('../middleware/auth');
const { authorize, isStudent } = require('../middleware/rbac');
const { uploadResume } = require('../config/multer');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Profile routes
router.get('/profile', isStudent, studentController.getProfile);
router.put('/profile', isStudent, [
    body('phone').optional().isMobilePhone(),
    body('address').optional().trim(),
], validate, studentController.updateProfile);

// Resume upload
router.post('/resume', isStudent, uploadResume, studentController.uploadResume);

// Opportunities
router.get('/opportunities', isStudent, studentController.getOpportunities);
router.get('/opportunities/:id', isStudent, studentController.getOpportunityDetails);

// Applications
router.get('/applications', isStudent, studentController.getApplications);
router.post('/applications', isStudent, [
    body('opportunityId').isUUID().withMessage('Valid opportunity ID required'),
    body('preferenceOrder').optional().isInt({ min: 1, max: 5 }).withMessage('Preference must be 1-5'),
], validate, studentController.createApplication);
router.patch('/applications/reorder', isStudent, [
    body('applicationIds').isArray({ min: 2, max: 5 }).withMessage('Application order must contain between 2 and 5 applications'),
    body('applicationIds.*').isUUID().withMessage('Each application ID must be valid'),
], validate, studentController.reorderApplications);
router.delete('/applications/:id', isStudent, studentController.withdrawApplication);

// Allocations
router.get('/allocations', isStudent, studentController.getAllocations);
router.get('/allocations/:id', isStudent, studentController.getAllocationDetails);

// Progress Reports
router.get('/allocations/:allocationId/reports', isStudent, studentController.getProgressReports);
router.post('/allocations/:allocationId/reports', isStudent, [
    body('weekNumber').isInt({ min: 1 }).withMessage('Week number is required'),
    body('reportContent').trim().notEmpty().withMessage('Report content is required'),
], validate, studentController.submitProgressReport);

// Grades
router.get('/grades', isStudent, studentController.getGrades);

// Dashboard stats
router.get('/dashboard', isStudent, studentController.getDashboard);

module.exports = router;

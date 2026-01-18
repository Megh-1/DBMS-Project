const express = require('express');
const { body } = require('express-validator');
const facultyController = require('../controllers/faculty.controller');
const { validate } = require('../middleware/validation');
const { authenticate } = require('../middleware/auth');
const { isFaculty } = require('../middleware/rbac');

const router = express.Router();

router.use(authenticate);
router.use(isFaculty);

// Profile
router.get('/profile', facultyController.getProfile);
router.put('/profile', facultyController.updateProfile);

// Assigned Stations
router.get('/stations', facultyController.getAssignedStations);
router.get('/stations/:stationId/students', facultyController.getStationStudents);

// Students & Progress
router.get('/students', facultyController.getAllocatedStudents);
router.get('/students/:allocationId', facultyController.getStudentDetails);
router.get('/students/:allocationId/reports', facultyController.getStudentReports);

// Evaluations
router.get('/evaluations', facultyController.getEvaluations);
router.post('/evaluations', [
    body('allocationId').isUUID(),
    body('evaluationType').isIn(['MID_TERM', 'FINAL']),
    body('technicalScore').isFloat({ min: 0, max: 100 }),
    body('communicationScore').isFloat({ min: 0, max: 100 }),
    body('professionalismScore').isFloat({ min: 0, max: 100 }),
], validate, facultyController.submitEvaluation);
router.put('/evaluations/:id', facultyController.updateEvaluation);

// Grades
router.post('/grades', [
    body('allocationId').isUUID(),
    body('letterGrade').notEmpty(),
    body('gradePoints').isFloat({ min: 0, max: 10 }),
    body('creditsEarned').isFloat({ min: 0 }),
], validate, facultyController.submitGrade);

// Dashboard
router.get('/dashboard', facultyController.getDashboard);

module.exports = router;

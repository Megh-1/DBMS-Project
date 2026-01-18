import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    login: (data) => api.post('/auth/login', data),
    register: (data) => api.post('/auth/register', data),
    getProfile: () => api.get('/auth/me'),
    logout: () => api.post('/auth/logout'),
};

// Student API
export const studentAPI = {
    getProfile: () => api.get('/students/profile'),
    updateProfile: (data) => api.put('/students/profile', data),
    uploadResume: (file) => {
        const formData = new FormData();
        formData.append('resume', file);
        return api.post('/students/resume', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
    getOpportunities: (params) => api.get('/students/opportunities', { params }),
    getOpportunityDetails: (id) => api.get(`/students/opportunities/${id}`),
    getApplications: () => api.get('/students/applications'),
    createApplication: (data) => api.post('/students/applications', data),
    withdrawApplication: (id) => api.delete(`/students/applications/${id}`),
    getAllocations: () => api.get('/students/allocations'),
    getAllocationDetails: (id) => api.get(`/students/allocations/${id}`),
    submitProgressReport: (allocationId, data) =>
        api.post(`/students/allocations/${allocationId}/reports`, data),
    getGrades: () => api.get('/students/grades'),
    getDashboard: () => api.get('/students/dashboard'),
};

// Faculty API
export const facultyAPI = {
    getProfile: () => api.get('/faculty/profile'),
    updateProfile: (data) => api.put('/faculty/profile', data),
    getAssignedStations: () => api.get('/faculty/stations'),
    getStationStudents: (stationId) => api.get(`/faculty/stations/${stationId}/students`),
    getAllocatedStudents: () => api.get('/faculty/students'),
    getStudentDetails: (allocationId) => api.get(`/faculty/students/${allocationId}`),
    getEvaluations: () => api.get('/faculty/evaluations'),
    submitEvaluation: (data) => api.post('/faculty/evaluations', data),
    updateEvaluation: (id, data) => api.put(`/faculty/evaluations/${id}`, data),
    submitGrade: (data) => api.post('/faculty/grades', data),
    getDashboard: () => api.get('/faculty/dashboard'),
};

// Station API
export const stationAPI = {
    getPublicStations: (params) => api.get('/stations/public', { params }),
    getPublicStationDetails: (id) => api.get(`/stations/public/${id}`),
    getStationProfile: () => api.get('/stations/profile'),
    updateStationProfile: (data) => api.put('/stations/profile', data),
    getOpportunities: () => api.get('/stations/opportunities'),
    createOpportunity: (data) => api.post('/stations/opportunities', data),
    updateOpportunity: (id, data) => api.put(`/stations/opportunities/${id}`, data),
    deleteOpportunity: (id) => api.delete(`/stations/opportunities/${id}`),
    getApplications: () => api.get('/stations/applications'),
    updateApplicationStatus: (id, status) =>
        api.patch(`/stations/applications/${id}/status`, { status }),
    getAllocatedStudents: () => api.get('/stations/students'),
    submitFeedback: (data) => api.post('/stations/feedback', data),
    confirmAttendance: (allocationId) =>
        api.patch(`/stations/feedback/${allocationId}/attendance`),
    confirmCompletion: (allocationId) =>
        api.patch(`/stations/feedback/${allocationId}/completion`),
    getDashboard: () => api.get('/stations/dashboard'),
    registerStation: (data) => api.post('/stations/register', data),
};

// Admin API
export const adminAPI = {
    getDashboard: () => api.get('/admin/dashboard'),
    getAnalytics: () => api.get('/admin/analytics'),
    generateReports: (type, timelineId) =>
        api.get('/admin/reports', { params: { type, timelineId } }),

    // Timelines
    getTimelines: () => api.get('/admin/timelines'),
    createTimeline: (data) => api.post('/admin/timelines', data),
    updateTimeline: (id, data) => api.put(`/admin/timelines/${id}`, data),
    deleteTimeline: (id) => api.delete(`/admin/timelines/${id}`),

    // Stations
    getStations: () => api.get('/admin/stations'),
    getPendingStations: () => api.get('/admin/stations/pending'),
    approveStation: (id) => api.patch(`/admin/stations/${id}/approve`),
    rejectStation: (id, reason) => api.patch(`/admin/stations/${id}/reject`, { reason }),

    // Faculty
    getFaculty: () => api.get('/admin/faculty'),
    getFacultyAssignments: () => api.get('/admin/faculty-assignments'),
    assignFacultyToStation: (data) => api.post('/admin/faculty-assignments', data),
    removeFacultyAssignment: (id) => api.delete(`/admin/faculty-assignments/${id}`),

    // Allocations
    getAllocations: (params) => api.get('/admin/allocations', { params }),
    runAllocation: (timelineId) => api.post('/admin/allocations/run', { timelineId }),
    createManualAllocation: (data) => api.post('/admin/allocations/manual', data),
    updateAllocation: (id, data) => api.patch(`/admin/allocations/${id}`, data),

    // Grading
    getGradingSchemes: () => api.get('/admin/grading-schemes'),
    createGradingScheme: (data) => api.post('/admin/grading-schemes', data),
    getCreditRules: () => api.get('/admin/credit-rules'),
    createCreditRule: (data) => api.post('/admin/credit-rules', data),
    getPendingGrades: () => api.get('/admin/grades/pending'),
    publishGrades: (gradeIds) => api.post('/admin/grades/publish', { gradeIds }),

    // Users
    getUsers: (params) => api.get('/admin/users', { params }),
    updateUserStatus: (id, isActive) => api.patch(`/admin/users/${id}/status`, { isActive }),

    // Audit
    getAuditLogs: (params) => api.get('/admin/audit-logs', { params }),
    getComplianceReport: () => api.get('/admin/compliance'),
};

// Notifications API
export const notificationAPI = {
    getNotifications: (params) => api.get('/notifications', { params }),
    getUnreadCount: () => api.get('/notifications/unread-count'),
    markAsRead: (id) => api.patch(`/notifications/${id}/read`),
    markAllAsRead: () => api.patch('/notifications/read-all'),
    deleteNotification: (id) => api.delete(`/notifications/${id}`),
};

export default api;

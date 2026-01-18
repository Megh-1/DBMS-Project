const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/database');
const { jwtSecret, jwtExpiresIn, saltRounds } = require('../config/auth');
const { createNotification } = require('../services/notification.service');

/**
 * Register a new user
 */
const register = async (req, res, next) => {
    try {
        const { email, password, role, name, ...profileData } = req.body;

        // Check if user exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(409).json({ error: 'User with this email already exists' });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Create user with role-specific profile
        const userData = {
            email,
            passwordHash,
            role,
            isActive: true,
            emailVerified: false,
        };

        // Add role-specific profile creation
        if (role === 'STUDENT') {
            userData.student = {
                create: {
                    name,
                    rollNumber: profileData.rollNumber,
                    department: profileData.department,
                    branch: profileData.branch || profileData.department,
                    cgpa: parseFloat(profileData.cgpa) || 0,
                    semester: parseInt(profileData.semester) || 1,
                    yearOfStudy: parseInt(profileData.yearOfStudy) || 1,
                    phone: profileData.phone,
                },
            };
        } else if (role === 'FACULTY') {
            userData.faculty = {
                create: {
                    name,
                    employeeId: profileData.employeeId,
                    department: profileData.department,
                    designation: profileData.designation || 'Assistant Professor',
                    specialization: profileData.specialization,
                },
            };
        } else if (role === 'STATION_MENTOR') {
            // Create new station for mentor registration
            if (!profileData.stationName || !profileData.stationLocation) {
                return res.status(400).json({ error: 'Station name and location are required for mentor registration' });
            }

            // First create the station
            const newStation = await prisma.station.create({
                data: {
                    name: profileData.stationName,
                    type: 'COMPANY',
                    location: profileData.stationLocation,
                    industry: profileData.stationIndustry || 'General',
                    contactEmail: email,
                    isApproved: false, // Requires admin approval
                },
            });

            userData.stationMentor = {
                create: {
                    name,
                    stationId: newStation.id,
                    designation: profileData.designation || 'Mentor',
                },
            };
        }

        const user = await prisma.user.create({
            data: userData,
            select: {
                id: true,
                email: true,
                role: true,
                createdAt: true,
            },
        });

        // Generate token
        const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: jwtExpiresIn });

        // Create welcome notification
        await createNotification(user.id, 'Welcome!', `Welcome to PS Portal. Please complete your profile.`, 'SUCCESS');

        res.status(201).json({
            message: 'Registration successful',
            user,
            token,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Login user
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({
            where: { email },
            include: {
                student: true,
                faculty: true,
                stationMentor: { include: { station: true } },
                admin: true,
            },
        });

        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        if (!user.isActive) {
            return res.status(403).json({ error: 'Account is deactivated. Please contact admin.' });
        }

        const isValidPassword = await bcrypt.compare(password, user.passwordHash);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Generate token
        const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: jwtExpiresIn });

        // Get profile based on role
        let profile = null;
        if (user.student) profile = user.student;
        else if (user.faculty) profile = user.faculty;
        else if (user.stationMentor) profile = user.stationMentor;
        else if (user.admin) profile = user.admin;

        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                isActive: user.isActive,
                emailVerified: user.emailVerified,
                profile,
            },
            token,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get current user profile
 */
const getProfile = async (req, res, next) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            include: {
                student: true,
                faculty: { include: { stationAssignments: { include: { station: true } } } },
                stationMentor: { include: { station: true } },
                admin: true,
            },
        });

        res.json({ user });
    } catch (error) {
        next(error);
    }
};

/**
 * Logout (just for audit purposes, JWT is stateless)
 */
const logout = async (req, res) => {
    res.json({ message: 'Logout successful' });
};

/**
 * Refresh token
 */
const refreshToken = async (req, res, next) => {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({ error: 'Token is required' });
        }

        const decoded = jwt.verify(token, jwtSecret, { ignoreExpiration: true });

        // Check if token is not too old (e.g., within 30 days)
        const tokenAge = Date.now() / 1000 - decoded.iat;
        if (tokenAge > 30 * 24 * 60 * 60) {
            return res.status(401).json({ error: 'Token is too old. Please login again.' });
        }

        const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
        if (!user || !user.isActive) {
            return res.status(401).json({ error: 'Invalid token' });
        }

        const newToken = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: jwtExpiresIn });

        res.json({ token: newToken });
    } catch (error) {
        next(error);
    }
};

/**
 * Forgot password
 */
const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        const user = await prisma.user.findUnique({ where: { email } });

        // Always return success to prevent email enumeration
        res.json({ message: 'If an account exists, a password reset link has been sent.' });

        // TODO: Send actual email with reset token
        // In production, generate a reset token and send email
    } catch (error) {
        next(error);
    }
};

/**
 * Reset password
 */
const resetPassword = async (req, res, next) => {
    try {
        const { token, password } = req.body;

        // TODO: Implement proper token verification
        // For now, this is a placeholder
        res.json({ message: 'Password reset functionality coming soon' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    getProfile,
    logout,
    refreshToken,
    forgotPassword,
    resetPassword,
};

const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

// Ensure upload directories exist
const uploadDir = process.env.UPLOAD_DIR || './uploads';
const resumeDir = path.join(uploadDir, 'resumes');
const reportDir = path.join(uploadDir, 'reports');

[uploadDir, resumeDir, reportDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let dest = uploadDir;

        if (file.fieldname === 'resume') {
            dest = resumeDir;
        } else if (file.fieldname === 'report') {
            dest = reportDir;
        }

        cb(null, dest);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    },
});

// File filter
const fileFilter = (req, file, cb) => {
    const allowedTypes = {
        resume: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        report: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'],
    };

    const allowed = allowedTypes[file.fieldname] || allowedTypes.report;

    if (allowed.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid file type. Allowed types: ${allowed.join(', ')}`), false);
    }
};

// Multer instances
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB default
    },
});

module.exports = {
    uploadResume: upload.single('resume'),
    uploadReport: upload.single('report'),
    upload,
};

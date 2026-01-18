const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting database seed...');

    // Create Admin User
    const adminPasswordHash = await bcrypt.hash('admin123', 10);
    const adminUser = await prisma.user.upsert({
        where: { email: 'admin@college.edu' },
        update: {},
        create: {
            id: uuidv4(),
            email: 'admin@college.edu',
            passwordHash: adminPasswordHash,
            role: 'ADMIN',
            isActive: true,
            emailVerified: true,
            admin: {
                create: {
                    id: uuidv4(),
                    name: 'System Administrator',
                },
            },
        },
    });
    console.log('✅ Admin user created:', adminUser.email);

    // Create Sample Faculty
    const facultyPasswordHash = await bcrypt.hash('faculty123', 10);
    const facultyUser = await prisma.user.upsert({
        where: { email: 'faculty@college.edu' },
        update: {},
        create: {
            id: uuidv4(),
            email: 'faculty@college.edu',
            passwordHash: facultyPasswordHash,
            role: 'FACULTY',
            isActive: true,
            emailVerified: true,
            faculty: {
                create: {
                    id: uuidv4(),
                    name: 'Dr. John Smith',
                    employeeId: 'FAC001',
                    department: 'Computer Science',
                    designation: 'Associate Professor',
                    specialization: 'Machine Learning',
                },
            },
        },
    });
    console.log('✅ Faculty user created:', facultyUser.email);

    // Create Sample Student
    const studentPasswordHash = await bcrypt.hash('student123', 10);
    const studentUser = await prisma.user.upsert({
        where: { email: 'student@college.edu' },
        update: {},
        create: {
            id: uuidv4(),
            email: 'student@college.edu',
            passwordHash: studentPasswordHash,
            role: 'STUDENT',
            isActive: true,
            emailVerified: true,
            student: {
                create: {
                    id: uuidv4(),
                    name: 'Jane Doe',
                    rollNumber: '2022CS001',
                    department: 'Computer Science',
                    branch: 'CSE',
                    cgpa: 8.5,
                    semester: 5,
                    yearOfStudy: 3,
                    phone: '9876543210',
                    eligibilityStatus: true,
                },
            },
        },
    });
    console.log('✅ Student user created:', studentUser.email);

    // Create Grading Schemes
    const gradingSchemes = [
        { name: 'A', minScore: 90, maxScore: 100, letterGrade: 'A', gradePoints: 10.0 },
        { name: 'A-', minScore: 80, maxScore: 89.99, letterGrade: 'A-', gradePoints: 9.0 },
        { name: 'B+', minScore: 70, maxScore: 79.99, letterGrade: 'B+', gradePoints: 8.0 },
        { name: 'B', minScore: 60, maxScore: 69.99, letterGrade: 'B', gradePoints: 7.0 },
        { name: 'C', minScore: 50, maxScore: 59.99, letterGrade: 'C', gradePoints: 6.0 },
        { name: 'F', minScore: 0, maxScore: 49.99, letterGrade: 'F', gradePoints: 0.0 },
    ];

    for (const scheme of gradingSchemes) {
        await prisma.gradingScheme.upsert({
            where: { id: scheme.name },
            update: scheme,
            create: { id: uuidv4(), ...scheme },
        });
    }
    console.log('✅ Grading schemes created');

    // Create Credit Rules
    const creditRules = [
        { type: 'PS1', credits: 6, minDuration: 8 },
        { type: 'PS2', credits: 20, minDuration: 20 },
        { type: 'SUMMER_INTERNSHIP', credits: 3, minDuration: 6 },
    ];

    for (const rule of creditRules) {
        await prisma.creditRule.create({
            data: { id: uuidv4(), ...rule },
        });
    }
    console.log('✅ Credit rules created');

    // Create Sample Academic Timeline
    const timeline = await prisma.academicTimeline.create({
        data: {
            id: uuidv4(),
            name: 'PS-1 Semester Spring 2026',
            type: 'PS1',
            academicYear: '2025-2026',
            applicationStart: new Date('2026-01-15'),
            applicationEnd: new Date('2026-02-15'),
            allocationDate: new Date('2026-02-20'),
            startDate: new Date('2026-05-01'),
            endDate: new Date('2026-07-15'),
            isActive: true,
        },
    });
    console.log('✅ Academic timeline created:', timeline.name);

    // Create Sample Station
    const stationMentorPasswordHash = await bcrypt.hash('mentor123', 10);

    const station = await prisma.station.create({
        data: {
            id: uuidv4(),
            name: 'Tech Corp India',
            type: 'COMPANY',
            industry: 'Information Technology',
            location: 'Bangalore, Karnataka',
            description: 'Leading technology company specializing in cloud solutions and AI/ML services.',
            website: 'https://techcorp.example.com',
            contactEmail: 'hr@techcorp.example.com',
            contactPhone: '080-12345678',
            isApproved: true,
            approvedById: adminUser.id,
        },
    });
    console.log('✅ Sample station created:', station.name);

    // Create Station Mentor
    const mentorUser = await prisma.user.create({
        data: {
            id: uuidv4(),
            email: 'mentor@techcorp.example.com',
            passwordHash: stationMentorPasswordHash,
            role: 'STATION_MENTOR',
            isActive: true,
            emailVerified: true,
            stationMentor: {
                create: {
                    id: uuidv4(),
                    stationId: station.id,
                    name: 'Rahul Kumar',
                    designation: 'Engineering Manager',
                },
            },
        },
    });
    console.log('✅ Station mentor created:', mentorUser.email);

    // Create Sample Opportunity
    const opportunity = await prisma.opportunity.create({
        data: {
            id: uuidv4(),
            stationId: station.id,
            timelineId: timeline.id,
            title: 'Software Development Intern',
            description: 'Work on cutting-edge cloud technologies. Experience with Node.js, React, and AWS preferred.',
            type: 'PS1',
            slotsAvailable: 5,
            minCgpa: 7.0,
            requiredSkills: 'JavaScript, Node.js, React, Git, Problem Solving',
            stipend: 25000,
            durationWeeks: 10,
            applicationDeadline: new Date('2026-02-10'),
            isActive: true,
        },
    });
    console.log('✅ Sample opportunity created:', opportunity.title);

    // Assign Faculty to Station
    await prisma.facultyStationAssignment.create({
        data: {
            id: uuidv4(),
            facultyId: (await prisma.faculty.findFirst()).id,
            stationId: station.id,
        },
    });
    console.log('✅ Faculty assigned to station');

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('   Admin: admin@college.edu / admin123');
    console.log('   Faculty: faculty@college.edu / faculty123');
    console.log('   Student: student@college.edu / student123');
    console.log('   Mentor: mentor@techcorp.example.com / mentor123');
}

main()
    .catch((e) => {
        console.error('❌ Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

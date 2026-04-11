const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");

const prisma = new PrismaClient();

const addDays = (date, days) => {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
};

const academicYearFor = (date) =>
  `${date.getFullYear()}-${date.getFullYear() + 1}`;

const findOrCreateBy = async (delegate, where, data) => {
  const existing = await delegate.findFirst({ where });

  if (existing) {
    return delegate.update({
      where: { id: existing.id },
      data,
    });
  }

  return delegate.create({
    data: {
      id: uuidv4(),
      ...data,
    },
  });
};

const upsertDemoAdmin = async ({ email, passwordHash, name }) =>
  prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      role: "ADMIN",
      isActive: true,
      emailVerified: true,
      admin: {
        upsert: {
          update: { name },
          create: { name },
        },
      },
    },
    create: {
      id: uuidv4(),
      email,
      passwordHash,
      role: "ADMIN",
      isActive: true,
      emailVerified: true,
      admin: {
        create: { name },
      },
    },
  });

const upsertDemoModerator = async ({ email, passwordHash }) =>
  prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      role: "MODERATOR",
      isActive: true,
      emailVerified: true,
    },
    create: {
      id: uuidv4(),
      email,
      passwordHash,
      role: "MODERATOR",
      isActive: true,
      emailVerified: true,
    },
  });

const upsertDemoFaculty = async ({
  email,
  passwordHash,
  name,
  employeeId,
  department,
  designation,
  specialization,
}) =>
  prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      role: "FACULTY",
      isActive: true,
      emailVerified: true,
      faculty: {
        upsert: {
          update: {
            name,
            employeeId,
            department,
            designation,
            specialization,
          },
          create: {
            name,
            employeeId,
            department,
            designation,
            specialization,
          },
        },
      },
    },
    create: {
      id: uuidv4(),
      email,
      passwordHash,
      role: "FACULTY",
      isActive: true,
      emailVerified: true,
      faculty: {
        create: {
          name,
          employeeId,
          department,
          designation,
          specialization,
        },
      },
    },
  });

const upsertDemoStudent = async ({
  email,
  passwordHash,
  name,
  rollNumber,
  department,
  branch,
  cgpa,
  semester,
  yearOfStudy,
  phone,
}) =>
  prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      role: "STUDENT",
      isActive: true,
      emailVerified: true,
      student: {
        upsert: {
          update: {
            name,
            rollNumber,
            department,
            branch,
            cgpa,
            semester,
            yearOfStudy,
            phone,
            eligibilityStatus: true,
          },
          create: {
            name,
            rollNumber,
            department,
            branch,
            cgpa,
            semester,
            yearOfStudy,
            phone,
            eligibilityStatus: true,
          },
        },
      },
    },
    create: {
      id: uuidv4(),
      email,
      passwordHash,
      role: "STUDENT",
      isActive: true,
      emailVerified: true,
      student: {
        create: {
          name,
          rollNumber,
          department,
          branch,
          cgpa,
          semester,
          yearOfStudy,
          phone,
          eligibilityStatus: true,
        },
      },
    },
  });

async function main() {
  console.log("🌱 Starting database seed...");
  const today = new Date();

  // Create Admin User
  const adminPasswordHash = await bcrypt.hash("admin123", 10);
  const adminUser = await upsertDemoAdmin({
    email: "admin@college.edu",
    passwordHash: adminPasswordHash,
    name: "System Administrator",
  });
  console.log("✅ Admin user created:", adminUser.email);

  const placementAdminUser = await upsertDemoAdmin({
    email: "coordinator@college.edu",
    passwordHash: adminPasswordHash,
    name: "Placement Coordinator",
  });
  console.log("✅ Additional admin user created:", placementAdminUser.email);

  const moderatorPasswordHash = await bcrypt.hash("moderator123", 10);
  const moderatorUser = await upsertDemoModerator({
    email: "moderator@college.edu",
    passwordHash: moderatorPasswordHash,
  });
  console.log("✅ Moderator user created:", moderatorUser.email);

  // Create Sample Faculty
  const facultyPasswordHash = await bcrypt.hash("faculty123", 10);
  const facultyUser = await upsertDemoFaculty({
    email: "faculty@college.edu",
    passwordHash: facultyPasswordHash,
    name: "Dr. John Smith",
    employeeId: "FAC001",
    department: "Computer Science",
    designation: "Associate Professor",
    specialization: "Machine Learning",
  });
  console.log("✅ Faculty user created:", facultyUser.email);

  const secondFacultyUser = await upsertDemoFaculty({
    email: "faculty2@college.edu",
    passwordHash: facultyPasswordHash,
    name: "Dr. Ananya Rao",
    employeeId: "FAC002",
    department: "Electrical Engineering",
    designation: "Assistant Professor",
    specialization: "Embedded Systems",
  });
  console.log("✅ Additional faculty user created:", secondFacultyUser.email);

  // Create Sample Student
  const studentPasswordHash = await bcrypt.hash("student123", 10);
  const studentUser = await upsertDemoStudent({
    email: "student@college.edu",
    passwordHash: studentPasswordHash,
    name: "Jane Doe",
    rollNumber: "2022CS001",
    department: "Computer Science",
    branch: "CSE",
    cgpa: 8.5,
    semester: 5,
    yearOfStudy: 3,
    phone: "9876543210",
  });
  console.log("✅ Student user created:", studentUser.email);

  const secondStudentUser = await upsertDemoStudent({
    email: "student2@college.edu",
    passwordHash: studentPasswordHash,
    name: "Aarav Menon",
    rollNumber: "2022CS017",
    department: "Computer Science",
    branch: "CSE",
    cgpa: 9.1,
    semester: 6,
    yearOfStudy: 3,
    phone: "9876500017",
  });
  console.log("✅ Additional student user created:", secondStudentUser.email);

  const thirdStudentUser = await upsertDemoStudent({
    email: "student3@college.edu",
    passwordHash: studentPasswordHash,
    name: "Nisha Patel",
    rollNumber: "2022EE011",
    department: "Electrical Engineering",
    branch: "EEE",
    cgpa: 7.2,
    semester: 6,
    yearOfStudy: 3,
    phone: "9876500011",
  });
  console.log("✅ Additional student user created:", thirdStudentUser.email);

  // Create Grading Schemes
  const gradingSchemes = [
    {
      name: "A",
      minScore: 90,
      maxScore: 100,
      letterGrade: "A",
      gradePoints: 10.0,
    },
    {
      name: "A-",
      minScore: 80,
      maxScore: 89.99,
      letterGrade: "A-",
      gradePoints: 9.0,
    },
    {
      name: "B+",
      minScore: 70,
      maxScore: 79.99,
      letterGrade: "B+",
      gradePoints: 8.0,
    },
    {
      name: "B",
      minScore: 60,
      maxScore: 69.99,
      letterGrade: "B",
      gradePoints: 7.0,
    },
    {
      name: "C",
      minScore: 50,
      maxScore: 59.99,
      letterGrade: "C",
      gradePoints: 6.0,
    },
    {
      name: "F",
      minScore: 0,
      maxScore: 49.99,
      letterGrade: "F",
      gradePoints: 0.0,
    },
  ];

  for (const scheme of gradingSchemes) {
    await findOrCreateBy(
      prisma.gradingScheme,
      { letterGrade: scheme.letterGrade },
      scheme,
    );
  }
  console.log("✅ Grading schemes created");

  // Create Credit Rules
  const creditRules = [
    { type: "PS1", credits: 6, minDuration: 8 },
    { type: "PS2", credits: 20, minDuration: 20 },
    { type: "SUMMER_INTERNSHIP", credits: 3, minDuration: 6 },
  ];

  for (const rule of creditRules) {
    await findOrCreateBy(prisma.creditRule, { type: rule.type }, rule);
  }
  console.log("✅ Credit rules created");

  // Create Demo Academic Timelines
  const timelines = {
    ps1Active: await findOrCreateBy(
      prisma.academicTimeline,
      { name: "PS-1 Active Demo Cycle" },
      {
        name: "PS-1 Active Demo Cycle",
        type: "PS1",
        academicYear: academicYearFor(today),
        applicationStart: addDays(today, -10),
        applicationEnd: addDays(today, 14),
        allocationDate: addDays(today, 20),
        startDate: addDays(today, 32),
        endDate: addDays(today, 92),
        isActive: true,
      },
    ),
    ps2Active: await findOrCreateBy(
      prisma.academicTimeline,
      { name: "PS-2 Active Demo Cycle" },
      {
        name: "PS-2 Active Demo Cycle",
        type: "PS2",
        academicYear: academicYearFor(today),
        applicationStart: addDays(today, -5),
        applicationEnd: addDays(today, 21),
        allocationDate: addDays(today, 28),
        startDate: addDays(today, 42),
        endDate: addDays(today, 150),
        isActive: true,
      },
    ),
    summerActive: await findOrCreateBy(
      prisma.academicTimeline,
      { name: "Summer Internship Demo Cycle" },
      {
        name: "Summer Internship Demo Cycle",
        type: "SUMMER",
        academicYear: academicYearFor(today),
        applicationStart: addDays(today, -7),
        applicationEnd: addDays(today, 28),
        allocationDate: addDays(today, 35),
        startDate: addDays(today, 49),
        endDate: addDays(today, 119),
        isActive: true,
      },
    ),
    archivedPs1: await findOrCreateBy(
      prisma.academicTimeline,
      { name: "PS-1 Archived Demo Cycle" },
      {
        name: "PS-1 Archived Demo Cycle",
        type: "PS1",
        academicYear: academicYearFor(addDays(today, -120)),
        applicationStart: addDays(today, -90),
        applicationEnd: addDays(today, -45),
        allocationDate: addDays(today, -38),
        startDate: addDays(today, -28),
        endDate: addDays(today, 20),
        isActive: false,
      },
    ),
  };
  console.log("✅ Demo academic timelines ensured");

  // Create Demo Stations
  const stationMentorPasswordHash = await bcrypt.hash("mentor123", 10);

  const techCorpStation = await findOrCreateBy(
    prisma.station,
    { contactEmail: "hr@techcorp.example.com" },
    {
      name: "Tech Corp India",
      type: "COMPANY",
      industry: "Information Technology",
      location: "Bangalore, Karnataka",
      description:
        "Leading technology company specializing in cloud solutions and AI/ML services.",
      website: "https://techcorp.example.com",
      contactEmail: "hr@techcorp.example.com",
      contactPhone: "080-12345678",
      isApproved: true,
      approvedById: adminUser.id,
    },
  );

  const dataForgeStation = await findOrCreateBy(
    prisma.station,
    { contactEmail: "careers@dataforge.example.com" },
    {
      name: "DataForge Labs",
      type: "COMPANY",
      industry: "Analytics and Data Platforms",
      location: "Hyderabad, Telangana",
      description:
        "Product engineering lab focused on analytics pipelines, experimentation systems, and internal AI tooling.",
      website: "https://dataforge.example.com",
      contactEmail: "careers@dataforge.example.com",
      contactPhone: "040-55551234",
      isApproved: true,
      approvedById: adminUser.id,
    },
  );
  console.log("✅ Demo stations ensured");

  // Create Station Mentor (idempotent for repeated seed runs)
  const mentorUser = await prisma.user.upsert({
    where: { email: "mentor@techcorp.example.com" },
    update: {
      passwordHash: stationMentorPasswordHash,
      role: "STATION_MENTOR",
      isActive: true,
      emailVerified: true,
      stationMentor: {
        upsert: {
          update: {
            stationId: techCorpStation.id,
            name: "Rahul Kumar",
            designation: "Engineering Manager",
          },
          create: {
            id: uuidv4(),
            stationId: techCorpStation.id,
            name: "Rahul Kumar",
            designation: "Engineering Manager",
          },
        },
      },
    },
    create: {
      id: uuidv4(),
      email: "mentor@techcorp.example.com",
      passwordHash: stationMentorPasswordHash,
      role: "STATION_MENTOR",
      isActive: true,
      emailVerified: true,
      stationMentor: {
        create: {
          id: uuidv4(),
          stationId: techCorpStation.id,
          name: "Rahul Kumar",
          designation: "Engineering Manager",
        },
      },
    },
  });
  console.log("✅ Station mentor created:", mentorUser.email);

  const secondMentorUser = await prisma.user.upsert({
    where: { email: "mentor@dataforge.example.com" },
    update: {
      passwordHash: stationMentorPasswordHash,
      role: "STATION_MENTOR",
      isActive: true,
      emailVerified: true,
      stationMentor: {
        upsert: {
          update: {
            stationId: dataForgeStation.id,
            name: "Meera Nair",
            designation: "Data Science Lead",
          },
          create: {
            id: uuidv4(),
            stationId: dataForgeStation.id,
            name: "Meera Nair",
            designation: "Data Science Lead",
          },
        },
      },
    },
    create: {
      id: uuidv4(),
      email: "mentor@dataforge.example.com",
      passwordHash: stationMentorPasswordHash,
      role: "STATION_MENTOR",
      isActive: true,
      emailVerified: true,
      stationMentor: {
        create: {
          id: uuidv4(),
          stationId: dataForgeStation.id,
          name: "Meera Nair",
          designation: "Data Science Lead",
        },
      },
    },
  });
  console.log("✅ Additional station mentor created:", secondMentorUser.email);

  // Create Example Opportunities
  const exampleOpportunities = [
    {
      title: "Software Development Intern",
      stationId: techCorpStation.id,
      timelineId: timelines.ps1Active.id,
      type: "PS1",
      description:
        "Build internal workflow tools with Node.js and React while shipping features to a live student-facing portal.",
      slotsAvailable: 5,
      minCgpa: 7.0,
      requiredSkills: "JavaScript, Node.js, React, Git, Problem Solving",
      stipend: 25000,
      durationWeeks: 10,
      applicationDeadline: addDays(today, 9),
      isActive: true,
    },
    {
      title: "Cloud Operations Analyst",
      stationId: techCorpStation.id,
      timelineId: timelines.ps1Active.id,
      type: "PS1",
      description:
        "Support observability, deployment automation, and cloud cost optimization for production services.",
      slotsAvailable: 3,
      minCgpa: 6.8,
      requiredSkills: "Linux, Bash, Monitoring, SQL, Communication",
      stipend: 22000,
      durationWeeks: 8,
      applicationDeadline: addDays(today, 12),
      isActive: true,
    },
    {
      title: "Backend Platform Intern",
      stationId: techCorpStation.id,
      timelineId: timelines.ps2Active.id,
      type: "PS2",
      description:
        "Work on APIs, asynchronous jobs, and database performance improvements for a multi-role portal platform.",
      slotsAvailable: 4,
      minCgpa: 7.4,
      requiredSkills: "Node.js, Express, MySQL, Prisma, API Design",
      stipend: 32000,
      durationWeeks: 20,
      applicationDeadline: addDays(today, 18),
      isActive: true,
    },
    {
      title: "Data Science Summer Intern",
      stationId: dataForgeStation.id,
      timelineId: timelines.summerActive.id,
      type: "SUMMER_INTERNSHIP",
      description:
        "Prototype analytics models, clean noisy datasets, and ship dashboards for operations and growth teams.",
      slotsAvailable: 4,
      minCgpa: 7.6,
      requiredSkills: "Python, SQL, Statistics, Data Visualization",
      stipend: 28000,
      durationWeeks: 8,
      applicationDeadline: addDays(today, 24),
      isActive: true,
    },
    {
      title: "Legacy Web Modernization Intern",
      stationId: dataForgeStation.id,
      timelineId: timelines.archivedPs1.id,
      type: "PS1",
      description:
        "Archived sample role kept in the portal so students can still see expired opportunities with clear status labeling.",
      slotsAvailable: 2,
      minCgpa: 6.5,
      requiredSkills: "HTML, CSS, JavaScript, UI Cleanup",
      stipend: 18000,
      durationWeeks: 6,
      applicationDeadline: addDays(today, -12),
      isActive: true,
    },
  ];

  for (const opportunityData of exampleOpportunities) {
    await findOrCreateBy(
      prisma.opportunity,
      { title: opportunityData.title, stationId: opportunityData.stationId },
      opportunityData,
    );
  }
  console.log(
    `✅ Example opportunities ensured: ${exampleOpportunities.length}`,
  );

  // Assign Faculty to Station
  const faculty = await prisma.faculty.findFirst();
  for (const stationId of [techCorpStation.id, dataForgeStation.id]) {
    const existingAssignment = await prisma.facultyStationAssignment.findFirst({
      where: { facultyId: faculty.id, stationId },
    });

    if (!existingAssignment) {
      await prisma.facultyStationAssignment.create({
        data: {
          id: uuidv4(),
          facultyId: faculty.id,
          stationId,
        },
      });
    }
  }
  console.log("✅ Faculty assignments ensured");

  console.log("\n🎉 Database seeding completed successfully!");
  console.log("\n📋 Test Credentials:");
  console.log("   Admin: admin@college.edu / admin123");
  console.log("   Admin: coordinator@college.edu / admin123");
  console.log("   Faculty: faculty@college.edu / faculty123");
  console.log("   Faculty: faculty2@college.edu / faculty123");
  console.log("   Student: student@college.edu / student123");
  console.log("   Student: student2@college.edu / student123");
  console.log("   Student: student3@college.edu / student123");
  console.log("   Mentor: mentor@techcorp.example.com / mentor123");
  console.log("   Mentor: mentor@dataforge.example.com / mentor123");
  console.log("   Moderator: moderator@college.edu / moderator123");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

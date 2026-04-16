const prisma = require("../config/database");
const fs = require("fs/promises");
const { toAbsoluteResumePath } = require("../utils/resumeParser");

const MAX_ITEMS = 6;

const pickRelevant = (items, query, keys) => {
  if (!query || !items?.length) {
    return items.slice(0, MAX_ITEMS);
  }

  const needle = query.toLowerCase();

  const scored = items
    .map((item) => {
      const haystack = keys
        .map((key) => String(item[key] || "").toLowerCase())
        .join(" ");
      const score = haystack.includes(needle) ? 1 : 0;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);

  return scored.slice(0, MAX_ITEMS);
};

const getStudentContext = async (userId, query) => {
  const student = await prisma.student.findUnique({
    where: { userId },
    select: {
      id: true,
      name: true,
      cgpa: true,
      department: true,
      branch: true,
      address: true,
      resumeUrl: true,
    },
  });

  const opportunities = await prisma.opportunity.findMany({
    where: {
      isActive: true,
      applicationDeadline: { gte: new Date() },
      station: { isApproved: true },
    },
    select: {
      id: true,
      title: true,
      type: true,
      requiredSkills: true,
      minCgpa: true,
      durationWeeks: true,
      station: {
        select: {
          name: true,
          location: true,
          industry: true,
        },
      },
    },
    orderBy: { applicationDeadline: "asc" },
    take: 30,
  });

  const normalized = opportunities.map((opportunity) => ({
    title: opportunity.title,
    type: opportunity.type,
    requiredSkills: opportunity.requiredSkills || "",
    minCgpa: opportunity.minCgpa,
    durationWeeks: opportunity.durationWeeks,
    stationName: opportunity.station?.name || "",
    location: opportunity.station?.location || "",
    industry: opportunity.station?.industry || "",
  }));

  const relevant = pickRelevant(normalized, query, [
    "title",
    "requiredSkills",
    "stationName",
    "location",
    "industry",
    "type",
  ]);

  return {
    role: "STUDENT",
    profile: {
      ...student,
      hasResume: Boolean(student?.resumeUrl),
      resumeLink: student?.resumeUrl ? `/api${student.resumeUrl}` : null,
    },
    opportunities: relevant,
  };
};

const buildResumeInlinePart = async (resumeUrl) => {
  try {
    const absolutePath = toAbsoluteResumePath(resumeUrl);
    if (!absolutePath || !absolutePath.toLowerCase().endsWith(".pdf")) {
      return null;
    }

    const buffer = await fs.readFile(absolutePath);

    // Keep payload bounded; files larger than 4 MB are skipped.
    if (buffer.length > 4 * 1024 * 1024) {
      return null;
    }

    return {
      inline_data: {
        mime_type: "application/pdf",
        data: buffer.toString("base64"),
      },
    };
  } catch {
    return null;
  }
};

const getFacultyContext = async (userId, query) => {
  const faculty = await prisma.faculty.findUnique({
    where: { userId },
    select: {
      id: true,
      name: true,
      department: true,
      designation: true,
      specialization: true,
    },
  });

  if (!faculty) {
    return { role: "FACULTY", profile: null, stations: [], students: [] };
  }

  const assignments = await prisma.facultyStationAssignment.findMany({
    where: { facultyId: faculty.id },
    select: {
      station: {
        select: {
          name: true,
          location: true,
          industry: true,
        },
      },
    },
    take: 20,
  });

  const students = await prisma.allocation.findMany({
    where: {
      station: {
        facultyAssignments: {
          some: { facultyId: faculty.id },
        },
      },
      status: "ACTIVE",
    },
    select: {
      student: {
        select: {
          name: true,
          rollNumber: true,
          department: true,
        },
      },
      opportunity: {
        select: {
          title: true,
          type: true,
        },
      },
      station: {
        select: {
          name: true,
        },
      },
    },
    take: 30,
  });

  const stationRows = assignments.map((entry) => ({
    stationName: entry.station?.name || "",
    location: entry.station?.location || "",
    industry: entry.station?.industry || "",
  }));

  const studentRows = students.map((entry) => ({
    studentName: entry.student?.name || "",
    rollNumber: entry.student?.rollNumber || "",
    department: entry.student?.department || "",
    stationName: entry.station?.name || "",
    opportunityTitle: entry.opportunity?.title || "",
    type: entry.opportunity?.type || "",
  }));

  return {
    role: "FACULTY",
    profile: faculty,
    stations: pickRelevant(stationRows, query, [
      "stationName",
      "location",
      "industry",
    ]),
    students: pickRelevant(studentRows, query, [
      "studentName",
      "rollNumber",
      "department",
      "stationName",
      "opportunityTitle",
      "type",
    ]),
  };
};

const getStationMentorContext = async (userId, query) => {
  const mentor = await prisma.stationMentor.findUnique({
    where: { userId },
    select: {
      name: true,
      designation: true,
      station: {
        select: {
          name: true,
          location: true,
          industry: true,
        },
      },
    },
  });

  const opportunities = await prisma.opportunity.findMany({
    where: {
      station: {
        mentors: {
          some: { userId },
        },
      },
    },
    select: {
      title: true,
      type: true,
      requiredSkills: true,
      slotsAvailable: true,
      applicationDeadline: true,
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  const rows = opportunities.map((opportunity) => ({
    title: opportunity.title,
    type: opportunity.type,
    requiredSkills: opportunity.requiredSkills || "",
    slotsAvailable: opportunity.slotsAvailable,
    applicationDeadline: opportunity.applicationDeadline,
  }));

  return {
    role: "STATION_MENTOR",
    profile: mentor,
    opportunities: pickRelevant(rows, query, [
      "title",
      "type",
      "requiredSkills",
    ]),
  };
};

const getAdminContext = async (query) => {
  const [pendingStations, activeTimelines, pendingReports, ungraded] =
    await Promise.all([
      prisma.station.count({ where: { isApproved: false } }),
      prisma.academicTimeline.count({ where: { isActive: true } }),
      prisma.moderatorReport.count({ where: { status: "PENDING" } }),
      prisma.grade.count({ where: { isPublished: false } }),
    ]);

  const users = await prisma.user.findMany({
    select: {
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return {
    role: "ADMIN",
    summary: {
      pendingStations,
      activeTimelines,
      pendingReports,
      ungraded,
    },
    users: pickRelevant(users, query, ["email", "role"]),
  };
};

const getRoleContext = async (user, query) => {
  if (user.role === "STUDENT") return getStudentContext(user.id, query);
  if (user.role === "FACULTY") return getFacultyContext(user.id, query);
  if (user.role === "STATION_MENTOR")
    return getStationMentorContext(user.id, query);
  if (user.role === "ADMIN") return getAdminContext(query);
  return { role: user.role, profile: null };
};

const buildPrompt = ({ roleContext, message }) => {
  const systemInstruction = [
    "You are AI Assistant for PS Portal.",
    "Give concise and practical suggestions based on the provided portal data context only.",
    "If asked for filters by skill or city, suggest matching opportunities/stations from context.",
    "If a resume PDF is attached, use it as additional context.",
    "When hasResume is true, do not ask the user to re-provide skills as a prerequisite.",
    "If data is missing, say what exact data is missing and suggest next query.",
    "Do not fabricate stations/opportunities/users that are not in context.",
  ].join(" ");

  return `${systemInstruction}\n\nROLE_CONTEXT:\n${JSON.stringify(roleContext, null, 2)}\n\nUSER_MESSAGE:\n${message}`;
};

const parseGeminiCandidate = (data) => {
  const candidate = data?.candidates?.[0];
  const replyText =
    candidate?.content?.parts
      ?.map((part) => part.text)
      .join("\n")
      .trim() || "";

  return {
    replyText,
    finishReason: candidate?.finishReason || null,
  };
};

const callGemini = async (promptText, resumeInlinePart = null) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-1.5-flash";

  if (!apiKey) {
    const error = new Error("GEMINI_API_KEY is not configured.");
    error.status = 500;
    throw error;
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      generationConfig: {
        temperature: 0.4,
        topP: 0.9,
        maxOutputTokens: 1200,
      },
      contents: [
        {
          role: "user",
          parts: resumeInlinePart
            ? [{ text: promptText }, resumeInlinePart]
            : [{ text: promptText }],
        },
      ],
    }),
  });

  if (!response.ok) {
    const payload = await response.text();
    const error = new Error(`Gemini request failed: ${payload}`);
    error.status = 502;
    throw error;
  }

  const data = await response.json();
  return parseGeminiCandidate(data);
};

const getAssistantReply = async ({ user, message }) => {
  const roleContext = await getRoleContext(user, message);
  const prompt = buildPrompt({ roleContext, message });
  const resumeInlinePart =
    user.role === "STUDENT"
      ? await buildResumeInlinePart(roleContext?.profile?.resumeUrl)
      : null;

  const firstPass = await callGemini(prompt, resumeInlinePart);
  let reply = firstPass.replyText;

  // Auto-continue once when model truncates at token limit.
  if (firstPass.finishReason === "MAX_TOKENS") {
    const continuationPrompt = `${prompt}\n\nYour previous response was truncated. Continue exactly from where you stopped. Do not repeat previous points.`;
    const secondPass = await callGemini(continuationPrompt, resumeInlinePart);
    const continuation = secondPass.replyText;

    if (continuation) {
      reply = `${reply}\n${continuation}`.trim();
    }
  }

  if (!reply) {
    reply = "I could not generate a response for that request.";
  }

  return {
    reply,
    role: user.role,
  };
};

module.exports = {
  getAssistantReply,
};

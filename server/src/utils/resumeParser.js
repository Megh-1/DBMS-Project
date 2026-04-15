const fs = require("fs/promises");
const path = require("path");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");

const MAX_SKILLS = 25;
const MAX_SNIPPET_CHARS = 3000;

const SKILL_KEYWORDS = [
  "javascript",
  "typescript",
  "python",
  "java",
  "c",
  "c++",
  "c#",
  "go",
  "rust",
  "php",
  "ruby",
  "react",
  "next.js",
  "node.js",
  "express",
  "django",
  "flask",
  "spring",
  "hibernate",
  "html",
  "css",
  "tailwind",
  "bootstrap",
  "redux",
  "mysql",
  "postgresql",
  "mongodb",
  "redis",
  "sqlite",
  "prisma",
  "aws",
  "azure",
  "gcp",
  "docker",
  "kubernetes",
  "nginx",
  "linux",
  "git",
  "github actions",
  "rest api",
  "graphql",
  "microservices",
  "tensorflow",
  "pytorch",
  "scikit-learn",
  "pandas",
  "numpy",
  "opencv",
  "tableau",
  "power bi",
  "excel",
  "figma",
  "postman",
  "data structures",
  "algorithms",
  "oop",
  "object oriented programming",
  "machine learning",
  "deep learning",
  "nlp",
  "communication",
  "leadership",
  "problem solving",
];

const toAbsoluteResumePath = (resumeUrl) => {
  if (!resumeUrl || typeof resumeUrl !== "string") return null;
  const normalized = resumeUrl.replace(/^\/+/, "");

  if (!normalized.startsWith("uploads/")) {
    return null;
  }

  return path.join(__dirname, "..", "..", normalized);
};

const getResumeMetaPath = (absolutePath) => {
  if (!absolutePath) return null;
  return `${absolutePath}.meta.json`;
};

const readResumeText = async (absolutePath) => {
  if (!absolutePath) return "";

  const ext = path.extname(absolutePath).toLowerCase();

  await fs.access(absolutePath);

  if (ext === ".pdf") {
    const buffer = await fs.readFile(absolutePath);
    const parsed = await pdfParse(buffer);
    return parsed?.text || "";
  }

  if (ext === ".docx") {
    const parsed = await mammoth.extractRawText({ path: absolutePath });
    return parsed?.value || "";
  }

  return "";
};

const normalizeSkill = (value) =>
  value.trim().toLowerCase().replace(/\s+/g, " ");

const collectSkillsFromSection = (text) => {
  const sectionMatch = text.match(
    /(technical skills|skills|technologies|tooling|tech stack)\s*[:\-]?\s*([\s\S]{0,700})/i,
  );

  if (!sectionMatch?.[2]) return [];

  const sectionText = sectionMatch[2].split(/\n\s*\n/)[0];

  return sectionText
    .split(/[\n,;/|]/)
    .map((token) => token.replace(/[\*\-]/g, "").trim())
    .filter((token) => token.length >= 2 && token.length <= 40)
    .map(normalizeSkill);
};

const extractSkillsFromText = (text) => {
  if (!text) return [];

  const content = text.toLowerCase();

  const keywordMatches = SKILL_KEYWORDS.filter((skill) => {
    if (skill.includes("+")) return content.includes(skill);

    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
    return regex.test(content);
  }).map(normalizeSkill);

  const sectionSkills = collectSkillsFromSection(text);

  const merged = [...new Set([...keywordMatches, ...sectionSkills])];
  return merged.slice(0, MAX_SKILLS);
};

const buildResumeMeta = (text) => {
  const compactText = (text || "").replace(/\s+/g, " ").trim();
  const extractedSkills = extractSkillsFromText(text);

  return {
    extractedSkills,
    resumeTextExtracted: Boolean(compactText),
    resumeTextSnippet: compactText.slice(0, MAX_SNIPPET_CHARS),
    updatedAt: new Date().toISOString(),
  };
};

const readResumeMeta = async (absolutePath) => {
  const metaPath = getResumeMetaPath(absolutePath);
  if (!metaPath) return null;

  try {
    const raw = await fs.readFile(metaPath, "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const writeResumeMeta = async (absolutePath, meta) => {
  const metaPath = getResumeMetaPath(absolutePath);
  if (!metaPath) return;

  await fs.writeFile(metaPath, JSON.stringify(meta), "utf8");
};

const parseResumeAndCache = async (absolutePath) => {
  try {
    const text = await readResumeText(absolutePath);
    const meta = buildResumeMeta(text);
    await writeResumeMeta(absolutePath, meta);
    return meta;
  } catch {
    return {
      extractedSkills: [],
      resumeTextExtracted: false,
      resumeTextSnippet: "",
      updatedAt: new Date().toISOString(),
    };
  }
};

const getResumeMetaFromUrl = async (resumeUrl) => {
  const absolutePath = toAbsoluteResumePath(resumeUrl);
  if (!absolutePath) {
    return {
      extractedSkills: [],
      resumeTextExtracted: false,
      resumeTextSnippet: "",
    };
  }

  const cached = await readResumeMeta(absolutePath);
  if (cached) {
    const hasUsefulExtraction =
      Boolean(cached.resumeTextExtracted) ||
      (Array.isArray(cached.extractedSkills) &&
        cached.extractedSkills.length > 0);

    if (hasUsefulExtraction) {
      return cached;
    }
  }

  return parseResumeAndCache(absolutePath);
};

module.exports = {
  toAbsoluteResumePath,
  parseResumeAndCache,
  getResumeMetaFromUrl,
};

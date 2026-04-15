export const getResumeViewUrl = (resumeUrl) => {
  if (!resumeUrl) return null;

  if (/^https?:\/\//i.test(resumeUrl)) {
    return resumeUrl;
  }

  if (resumeUrl.startsWith("/api/uploads/")) {
    return resumeUrl;
  }

  if (resumeUrl.startsWith("/uploads/")) {
    return `/api${resumeUrl}`;
  }

  return resumeUrl;
};

import { useState, useEffect } from "react";
import { studentAPI } from "../../api/axios";
import { User, Upload, Check } from "lucide-react";
import toast from "react-hot-toast";
import { SkeletonDashboard } from "../../components/ui/Skeleton";
import { getResumeViewUrl } from "../../utils/resumeUrl";

function StudentProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await studentAPI.getProfile();
      setProfile(res.data.student);
    } catch (error) {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    setUploading(true);
    try {
      const res = await studentAPI.uploadResume(file);
      const extracted = res?.data?.extraction?.extractedSkills || [];

      if (extracted.length > 0) {
        toast.success(`Resume uploaded. Extracted ${extracted.length} skills.`);
      } else {
        toast.success(
          "Resume uploaded successfully. Skill extraction is still processing.",
        );
      }
      fetchProfile();
    } catch (error) {
      toast.error("Failed to upload resume");
    } finally {
      setUploading(false);
    }
  };

  if (loading) return null;

  return (
    <div>
      <div className="page-header">
        <h1>My Profile</h1>
        <p>View and update your academic profile</p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "var(--space-lg)",
        }}
      >
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Personal Information</h3>
          </div>
          <div className="card-body">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "var(--space-md)",
                marginBottom: "var(--space-lg)",
              }}
            >
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: "50%",
                  background: "var(--gradient-primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "2rem",
                  fontWeight: 600,
                  color: "white",
                }}
              >
                {profile?.name?.charAt(0)}
              </div>
              <div>
                <h3>{profile?.name}</h3>
                <p className="text-muted">{profile?.user?.email}</p>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "var(--space-md)",
              }}
            >
              <div>
                <span className="text-muted">Roll Number</span>
                <p style={{ fontWeight: 500 }}>{profile?.rollNumber}</p>
              </div>
              <div>
                <span className="text-muted">Department</span>
                <p style={{ fontWeight: 500 }}>{profile?.department}</p>
              </div>
              <div>
                <span className="text-muted">Branch</span>
                <p style={{ fontWeight: 500 }}>{profile?.branch}</p>
              </div>
              <div>
                <span className="text-muted">Phone</span>
                <p style={{ fontWeight: 500 }}>{profile?.phone || "Not set"}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Academic Details</h3>
          </div>
          <div className="card-body">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                gap: "var(--space-lg)",
              }}
            >
              <div className="stat-card">
                <div className="stat-content" style={{ textAlign: "center" }}>
                  <div className="stat-value">{profile?.cgpa?.toFixed(2)}</div>
                  <div className="stat-label">CGPA</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-content" style={{ textAlign: "center" }}>
                  <div className="stat-value">{profile?.semester}</div>
                  <div className="stat-label">Current Semester</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-content" style={{ textAlign: "center" }}>
                  <div className="stat-value">{profile?.yearOfStudy}</div>
                  <div className="stat-label">Year of Study</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-content" style={{ textAlign: "center" }}>
                  <div className="stat-value">
                    {profile?.eligibilityStatus ? (
                      <Check color="var(--color-success)" />
                    ) : (
                      "✗"
                    )}
                  </div>
                  <div className="stat-label">Eligibility</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card mt-lg">
        <div className="card-header">
          <h3 className="card-title">Resume</h3>
        </div>
        <div className="card-body">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--space-lg)",
            }}
          >
            {profile?.resumeUrl ? (
              <a
                href={getResumeViewUrl(profile.resumeUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                View Current Resume
              </a>
            ) : (
              <p className="text-muted">No resume uploaded</p>
            )}
            <label className="btn btn-primary" style={{ cursor: "pointer" }}>
              <Upload size={18} />
              {uploading ? "Uploading..." : "Upload New Resume"}
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleResumeUpload}
                style={{ display: "none" }}
                disabled={uploading}
              />
            </label>
          </div>
          <p className="text-muted text-sm mt-sm">
            Accepted formats: PDF, DOC, DOCX (Max 5MB)
          </p>
        </div>
      </div>
    </div>
  );
}

export default StudentProfile;

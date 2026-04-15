import { useState, useEffect } from "react";
import { stationAPI } from "../../api/axios";
import { Check, X } from "lucide-react";
import toast from "react-hot-toast";
import { SkeletonDashboard } from "../../components/ui/Skeleton";
import { getResumeViewUrl } from "../../utils/resumeUrl";

function StationApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await stationAPI.getApplications();
      setApplications(res.data.applications);
    } catch (error) {
      toast.error("Failed to load applications");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await stationAPI.updateApplicationStatus(id, status);
      toast.success(`Application ${status.toLowerCase()}`);
      fetchApplications();
    } catch (error) {
      toast.error("Failed to update");
    }
  };

  const openStudentProfile = async (applicationId) => {
    try {
      setDetailsLoading(true);
      const res = await stationAPI.getApplicationDetails(applicationId);
      setSelectedApplication(res.data.application);
    } catch (error) {
      toast.error("Failed to load student details");
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeProfile = () => {
    setSelectedApplication(null);
  };

  const getStatusBadge = (status) =>
    ({
      PENDING: "badge-warning",
      SHORTLISTED: "badge-info",
      ACCEPTED: "badge-success",
      REJECTED: "badge-error",
    })[status] || "badge-primary";

  if (loading) return <SkeletonDashboard />;

  const student = selectedApplication?.student;
  const opportunity = selectedApplication?.opportunity;

  return (
    <div>
      <div className="page-header">
        <h1>Applications</h1>
        <p>Review and manage student applications</p>
      </div>

      {(detailsLoading || selectedApplication) && (
        <div className="card" style={{ marginBottom: 16 }}>
          {detailsLoading ? (
            <p className="text-muted">Loading student profile...</p>
          ) : (
            <>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  alignItems: "flex-start",
                  marginBottom: 12,
                }}
              >
                <div>
                  <h3>{student?.name}</h3>
                  <p className="text-muted">
                    {student?.rollNumber} • {student?.department} (
                    {student?.branch})
                  </p>
                </div>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={closeProfile}
                >
                  Close
                </button>
              </div>

              <div className="dashboard-grid" style={{ marginBottom: 12 }}>
                <div className="stat-card">
                  <h4>Email</h4>
                  <p>{student?.user?.email || "-"}</p>
                </div>
                <div className="stat-card">
                  <h4>Phone</h4>
                  <p>{student?.phone || "-"}</p>
                </div>
                <div className="stat-card">
                  <h4>CGPA</h4>
                  <p>{student?.cgpa ?? "-"}</p>
                </div>
                <div className="stat-card">
                  <h4>Semester / Year</h4>
                  <p>
                    {student?.semester || "-"} / {student?.yearOfStudy || "-"}
                  </p>
                </div>
              </div>

              <div className="dashboard-grid" style={{ marginBottom: 12 }}>
                <div className="stat-card">
                  <h4>Applied For</h4>
                  <p>{opportunity?.title || "-"}</p>
                </div>
                <div className="stat-card">
                  <h4>Type</h4>
                  <p>{opportunity?.type || "-"}</p>
                </div>
                <div className="stat-card">
                  <h4>Address</h4>
                  <p>{student?.address || "-"}</p>
                </div>
                <div className="stat-card">
                  <h4>Eligibility</h4>
                  <p>
                    {student?.eligibilityStatus ? "Eligible" : "Not Eligible"}
                  </p>
                </div>
              </div>

              <div className="dashboard-grid">
                <div className="stat-card">
                  <h4>Preference</h4>
                  <p>{selectedApplication?.preferenceOrder || "-"}</p>
                </div>
                <div className="stat-card">
                  <h4>Status</h4>
                  <p>{selectedApplication?.status || "-"}</p>
                </div>
                <div className="stat-card">
                  <h4>Applied At</h4>
                  <p>
                    {selectedApplication?.appliedAt
                      ? new Date(selectedApplication.appliedAt).toLocaleString()
                      : "-"}
                  </p>
                </div>
                <div className="stat-card">
                  <h4>Min CGPA (Opportunity)</h4>
                  <p>{opportunity?.minCgpa ?? "-"}</p>
                </div>
              </div>

              {student?.resumeUrl && (
                <div style={{ marginTop: 10 }}>
                  <a
                    href={getResumeViewUrl(student.resumeUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    View Resume
                  </a>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {applications.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <p>No applications received yet</p>
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Roll No</th>
                <th>CGPA</th>
                <th>Position</th>
                <th>Preference</th>
                <th>Status</th>
                <th>Resume</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  <td>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ paddingLeft: 0 }}
                      onClick={() => openStudentProfile(app.id)}
                    >
                      <strong>{app.student?.name}</strong>
                    </button>
                    <br />
                    <span className="text-muted text-sm">
                      {app.student?.department}
                    </span>
                  </td>
                  <td>{app.student?.rollNumber}</td>
                  <td>{app.student?.cgpa?.toFixed(2)}</td>
                  <td>{app.opportunity?.title}</td>
                  <td style={{ textAlign: "center" }}>{app.preferenceOrder}</td>
                  <td>
                    <span className={`badge ${getStatusBadge(app.status)}`}>
                      {app.status}
                    </span>
                  </td>
                  <td>
                    {app.student?.resumeUrl ? (
                      <a
                        href={getResumeViewUrl(app.student.resumeUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost btn-sm"
                      >
                        View
                      </a>
                    ) : (
                      "N/A"
                    )}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => openStudentProfile(app.id)}
                      >
                        View Profile
                      </button>
                      {app.status === "PENDING" && (
                        <>
                          <button
                            className="btn btn-sm btn-success"
                            onClick={() => updateStatus(app.id, "SHORTLISTED")}
                          >
                            <Check size={14} />
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => updateStatus(app.id, "REJECTED")}
                          >
                            <X size={14} />
                          </button>
                        </>
                      )}
                      {app.status === "SHORTLISTED" && (
                        <button
                          className="btn btn-sm btn-success"
                          onClick={() => updateStatus(app.id, "ACCEPTED")}
                        >
                          Accept
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default StationApplications;

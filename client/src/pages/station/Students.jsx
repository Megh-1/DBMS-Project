import { useState, useEffect } from "react";
import { stationAPI } from "../../api/axios";
import { CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import { SkeletonDashboard } from "../../components/ui/Skeleton";
import { getResumeViewUrl } from "../../utils/resumeUrl";

function StationStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAllocation, setSelectedAllocation] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await stationAPI.getAllocatedStudents();
      setStudents(res.data.students);
    } catch (error) {
      toast.error("Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  const confirmAttendance = async (allocationId) => {
    try {
      await stationAPI.confirmAttendance(allocationId);
      toast.success("Attendance confirmed");
      fetchStudents();
    } catch (error) {
      toast.error("Failed to confirm");
    }
  };

  const confirmCompletion = async (allocationId) => {
    try {
      await stationAPI.confirmCompletion(allocationId);
      toast.success("Completion confirmed");
      fetchStudents();
    } catch (error) {
      toast.error("Failed to confirm");
    }
  };

  const openStudentProfile = async (allocationId) => {
    try {
      setDetailsLoading(true);
      const res = await stationAPI.getStudentDetails(allocationId);
      setSelectedAllocation(res.data.allocation);
    } catch (error) {
      toast.error("Failed to load student profile");
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeStudentProfile = () => {
    setSelectedAllocation(null);
  };

  const getStatusBadge = (status) =>
    ({
      ACTIVE: "badge-success",
      COMPLETED: "badge-primary",
      WITHDRAWN: "badge-error",
    })[status] || "badge-primary";

  if (loading) return <SkeletonDashboard />;

  const student = selectedAllocation?.student;
  const opportunity = selectedAllocation?.opportunity;
  const latestReport = selectedAllocation?.progressReports?.length
    ? selectedAllocation.progressReports[
        selectedAllocation.progressReports.length - 1
      ]
    : null;

  return (
    <div>
      <div className="page-header">
        <h1>Allocated Students</h1>
        <p>Manage students allocated to your station</p>
      </div>

      {(detailsLoading || selectedAllocation) && (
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
                  onClick={closeStudentProfile}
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
                  <h4>Allocated Role</h4>
                  <p>{opportunity?.title || "-"}</p>
                </div>
                <div className="stat-card">
                  <h4>Opportunity Type</h4>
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

              {student?.resumeUrl && (
                <div style={{ marginBottom: 10 }}>
                  <a
                    href={getResumeViewUrl(student.resumeUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    Open Resume
                  </a>
                </div>
              )}

              <div className="card" style={{ marginTop: 8 }}>
                <h4 style={{ marginBottom: 6 }}>Latest Progress Update</h4>
                {latestReport ? (
                  <p>
                    Week {latestReport.weekNumber}:{" "}
                    {latestReport.workSummary || "No summary provided."}
                  </p>
                ) : (
                  <p className="text-muted">
                    No progress reports submitted yet.
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {students.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <p>No students allocated yet</p>
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Position</th>
                <th>Status</th>
                <th>Attendance</th>
                <th>Completion</th>
                <th>Resume</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((alloc) => (
                <tr key={alloc.id}>
                  <td>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => openStudentProfile(alloc.id)}
                      style={{ paddingLeft: 0 }}
                    >
                      <strong>{alloc.student?.name}</strong>
                    </button>
                    <br />
                    <span className="text-muted text-sm">
                      {alloc.student?.rollNumber}
                    </span>
                  </td>
                  <td>{alloc.opportunity?.title}</td>
                  <td>
                    <span className={`badge ${getStatusBadge(alloc.status)}`}>
                      {alloc.status}
                    </span>
                  </td>
                  <td>
                    {alloc.stationFeedback?.attendanceConfirmed ? (
                      <CheckCircle size={18} color="var(--color-success)" />
                    ) : (
                      "-"
                    )}
                  </td>
                  <td>
                    {alloc.stationFeedback?.completionConfirmed ? (
                      <CheckCircle size={18} color="var(--color-success)" />
                    ) : (
                      "-"
                    )}
                  </td>
                  <td>
                    {alloc.student?.resumeUrl ? (
                      <a
                        href={getResumeViewUrl(alloc.student.resumeUrl)}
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
                    {alloc.status === "ACTIVE" && (
                      <div style={{ display: "flex", gap: 4 }}>
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => openStudentProfile(alloc.id)}
                        >
                          View Profile
                        </button>
                        {!alloc.stationFeedback?.attendanceConfirmed && (
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => confirmAttendance(alloc.id)}
                          >
                            Confirm Attendance
                          </button>
                        )}
                        {alloc.stationFeedback?.attendanceConfirmed &&
                          !alloc.stationFeedback?.completionConfirmed && (
                            <button
                              className="btn btn-sm btn-success"
                              onClick={() => confirmCompletion(alloc.id)}
                            >
                              Confirm Completion
                            </button>
                          )}
                      </div>
                    )}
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

export default StationStudents;

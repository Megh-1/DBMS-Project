import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { adminAPI } from "../../api/axios";

function Moderators() {
  const [moderators, setModerators] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [moderatorsRes, reportsRes] = await Promise.all([
          adminAPI.getModerators(),
          adminAPI.getModeratorReports(),
        ]);

        setModerators(moderatorsRes.data.moderators || []);
        setReports(reportsRes.data.reports || []);
      } catch (error) {
        toast.error("Failed to load moderator data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const statusBadgeClass = (status) => {
    if (status === "RESOLVED") return "badge-success";
    if (status === "REVIEWED") return "badge-info";
    return "badge-warning";
  };

  if (loading) return null;

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>Moderators</h1>
        <p>
          View moderator accounts and all moderator reports submitted to admins.
        </p>
      </div>

      <div className="card">
        <h3>Moderator Accounts</h3>
        {moderators.length === 0 ? (
          <div className="empty-state mt-md">
            <p>No moderator accounts found.</p>
          </div>
        ) : (
          <div className="table-container mt-md">
            <table className="table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Email Verified</th>
                  <th>Reports Submitted</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {moderators.map((moderator) => (
                  <tr key={moderator.id}>
                    <td>{moderator.email}</td>
                    <td>
                      <span
                        className={`badge ${
                          moderator.isActive ? "badge-success" : "badge-error"
                        }`}
                      >
                        {moderator.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      {moderator.emailVerified ? "Verified" : "Not verified"}
                    </td>
                    <td>{moderator._count?.moderatorReports || 0}</td>
                    <td>{new Date(moderator.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h3>Moderator Reports</h3>
        {reports.length === 0 ? (
          <div className="empty-state mt-md">
            <p>No moderator reports submitted yet.</p>
          </div>
        ) : (
          <div className="table-container mt-md">
            <table className="table">
              <thead>
                <tr>
                  <th>Moderator</th>
                  <th>Type</th>
                  <th>Target</th>
                  <th>Status</th>
                  <th>Reviewed By</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id}>
                    <td>{report.reporter?.email || "Unknown"}</td>
                    <td>{report.reportType}</td>
                    <td>{report.targetId || "-"}</td>
                    <td>
                      <span
                        className={`badge ${statusBadgeClass(report.status)}`}
                      >
                        {report.status}
                      </span>
                    </td>
                    <td>{report.reviewedBy?.email || "-"}</td>
                    <td>{new Date(report.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Moderators;

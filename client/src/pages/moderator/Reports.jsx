import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { moderatorAPI } from "../../api/axios";

const initialForm = {
  reportType: "STUDENT",
  targetId: "",
  description: "",
};

function ModeratorReports() {
  const [form, setForm] = useState(initialForm);
  const [reports, setReports] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchReports = async () => {
    try {
      const res = await moderatorAPI.getReports();
      setReports(res.data.reports);
    } catch (error) {
      toast.error("Failed to load reports");
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const submitReport = async (event) => {
    event.preventDefault();

    if (!form.description.trim()) {
      toast.error("Description is required");
      return;
    }

    try {
      setSubmitting(true);
      await moderatorAPI.createReport({
        reportType: form.reportType,
        targetId: form.targetId || undefined,
        description: form.description,
      });
      toast.success("Report submitted to admin");
      setForm(initialForm);
      await fetchReports();
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to submit report");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    if (status === "RESOLVED") return "badge-success";
    if (status === "REVIEWED") return "badge-info";
    return "badge-warning";
  };

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>Moderator Reports</h1>
        <p>Escalate violations or unusual activity to administrators.</p>
      </div>

      <form className="card" onSubmit={submitReport}>
        <h3>Create Report</h3>

        <div className="form-group mt-md">
          <label className="form-label">Report Type</label>
          <select
            className="form-select"
            value={form.reportType}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, reportType: event.target.value }))
            }
          >
            <option value="STUDENT">Student</option>
            <option value="FACULTY">Faculty</option>
            <option value="STATION">Station</option>
            <option value="OPPORTUNITY">Opportunity</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        <div className="form-group mt-md">
          <label className="form-label">Target ID (optional)</label>
          <input
            className="form-input"
            value={form.targetId}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, targetId: event.target.value }))
            }
            placeholder="Entity ID, roll number, or reference"
          />
        </div>

        <div className="form-group mt-md">
          <label className="form-label">Description</label>
          <textarea
            className="form-textarea"
            rows={4}
            value={form.description}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, description: event.target.value }))
            }
            placeholder="Describe the issue and why it should be reviewed by admin"
            required
          />
        </div>

        <div className="mt-md">
          <button
            className="btn btn-primary"
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Report"}
          </button>
        </div>
      </form>

      <div className="card">
        <h3>My Submitted Reports</h3>

        {reports.length === 0 ? (
          <div className="empty-state mt-md">
            <p>No reports submitted yet.</p>
          </div>
        ) : (
          <div className="table-container mt-md">
            <table className="table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Target</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id}>
                    <td>{report.reportType}</td>
                    <td>{report.targetId || "-"}</td>
                    <td>
                      <span
                        className={`badge ${getStatusBadge(report.status)}`}
                      >
                        {report.status}
                      </span>
                    </td>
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

export default ModeratorReports;

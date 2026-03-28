import { useState, useEffect } from "react";
import { adminAPI } from "../../api/axios";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";
import { SkeletonDashboard } from "../../components/ui/Skeleton";
import { ModalPortal } from "../../components/common/ModalPortal";

function Timelines() {
  const [timelines, setTimelines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "PS1",
    academicYear: "2025-2026",
    applicationStart: "",
    applicationEnd: "",
    allocationDate: "",
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    fetchTimelines();
  }, []);

  const fetchTimelines = async () => {
    try {
      const res = await adminAPI.getTimelines();
      setTimelines(res.data.timelines);
    } catch {
      toast.error("Failed to load");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.createTimeline(form);
      toast.success("Timeline created");
      setShowModal(false);
      fetchTimelines();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed");
    }
  };

  if (loading) return null;

  return (
    <div>
      <div
        className="page-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h1>Academic Timelines</h1>
          <p>Configure PS-1, PS-2, and Summer Internship timelines</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> New Timeline
        </button>
      </div>

      {timelines.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <p>No timelines configured</p>
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Year</th>
                <th>Application Period</th>
                <th>Program Period</th>
                <th>Status</th>
                <th>Opportunities</th>
              </tr>
            </thead>
            <tbody>
              {timelines.map((t) => (
                <tr key={t.id}>
                  <td>
                    <strong>{t.name}</strong>
                  </td>
                  <td>
                    <span className="badge badge-primary">{t.type}</span>
                  </td>
                  <td>{t.academicYear}</td>
                  <td className="text-sm">
                    {new Date(t.applicationStart).toLocaleDateString()} -{" "}
                    {new Date(t.applicationEnd).toLocaleDateString()}
                  </td>
                  <td className="text-sm">
                    {new Date(t.startDate).toLocaleDateString()} -{" "}
                    {new Date(t.endDate).toLocaleDateString()}
                  </td>
                  <td>
                    <span
                      className={`badge ${t.isActive ? "badge-success" : "badge-error"}`}
                    >
                      {t.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>{t._count?.opportunities || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ModalPortal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="New Timeline"
        submitLabel="Create"
        onSubmit={handleSubmit}
      >
        <div className="form-group">
          <label className="form-label">Name</label>
          <input
            className="form-input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="PS-1 Semester Spring 2026"
            required
          />
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "var(--space-md)",
          }}
        >
          <div className="form-group">
            <label className="form-label">Type</label>
            <select
              className="form-select"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="PS1">PS-1</option>
              <option value="PS2">PS-2</option>
              <option value="SUMMER">Summer</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Academic Year</label>
            <input
              className="form-input"
              value={form.academicYear}
              onChange={(e) =>
                setForm({ ...form, academicYear: e.target.value })
              }
              required
            />
          </div>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "var(--space-md)",
          }}
        >
          <div className="form-group">
            <label className="form-label">Application Start</label>
            <input
              type="date"
              className="form-input"
              value={form.applicationStart}
              onChange={(e) =>
                setForm({ ...form, applicationStart: e.target.value })
              }
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Application End</label>
            <input
              type="date"
              className="form-input"
              value={form.applicationEnd}
              onChange={(e) =>
                setForm({ ...form, applicationEnd: e.target.value })
              }
              required
            />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Allocation Date</label>
          <input
            type="date"
            className="form-input"
            value={form.allocationDate}
            onChange={(e) =>
              setForm({ ...form, allocationDate: e.target.value })
            }
            required
          />
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "var(--space-md)",
          }}
        >
          <div className="form-group">
            <label className="form-label">Program Start</label>
            <input
              type="date"
              className="form-input"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Program End</label>
            <input
              type="date"
              className="form-input"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              required
            />
          </div>
        </div>
      </ModalPortal>
    </div>
  );
}

export default Timelines;

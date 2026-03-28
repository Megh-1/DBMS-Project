import { useState, useEffect } from "react";
import { stationAPI } from "../../api/axios";
import { Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { SkeletonDashboard } from "../../components/ui/Skeleton";
import { ModalPortal } from "../../components/common/ModalPortal";

function StationOpportunities() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "PS1",
    slotsAvailable: 5,
    minCgpa: 7,
    stipend: "",
    durationWeeks: 8,
    applicationDeadline: "",
    requiredSkills: "",
  });

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const fetchOpportunities = async () => {
    try {
      const res = await stationAPI.getOpportunities();
      setOpportunities(res.data.opportunities);
    } catch (error) {
      toast.error("Failed to load opportunities");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await stationAPI.createOpportunity({
        ...form,
        slotsAvailable: parseInt(form.slotsAvailable),
        minCgpa: parseFloat(form.minCgpa),
        stipend: parseInt(form.stipend) || null,
        durationWeeks: parseInt(form.durationWeeks),
      });
      toast.success("Opportunity created");
      setShowModal(false);
      fetchOpportunities();
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to create");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this opportunity?")) return;
    try {
      await stationAPI.deleteOpportunity(id);
      toast.success("Deleted");
      fetchOpportunities();
    } catch (error) {
      toast.error(error.response?.data?.error || "Cannot delete");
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
          <h1>Opportunities</h1>
          <p>Manage your PS and internship postings</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> New Opportunity
        </button>
      </div>

      {opportunities.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <p>No opportunities posted yet</p>
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Slots</th>
                <th>Applications</th>
                <th>Deadline</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {opportunities.map((opp) => (
                <tr key={opp.id}>
                  <td>
                    <strong>{opp.title}</strong>
                  </td>
                  <td>
                    <span className="badge badge-primary">{opp.type}</span>
                  </td>
                  <td>{opp.slotsAvailable}</td>
                  <td>{opp._count?.applications || 0}</td>
                  <td>
                    {new Date(opp.applicationDeadline).toLocaleDateString()}
                  </td>
                  <td>
                    <span
                      className={`badge ${opp.isActive ? "badge-success" : "badge-error"}`}
                    >
                      {opp.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleDelete(opp.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ModalPortal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="New Opportunity"
        submitLabel="Create"
        onSubmit={handleSubmit}
      >
        <div className="form-group">
          <label className="form-label">Title</label>
          <input
            className="form-input"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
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
              <option value="SUMMER_INTERNSHIP">Summer Internship</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Slots</label>
            <input
              type="number"
              className="form-input"
              value={form.slotsAvailable}
              onChange={(e) =>
                setForm({ ...form, slotsAvailable: e.target.value })
              }
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Min CGPA</label>
            <input
              type="number"
              step="0.1"
              className="form-input"
              value={form.minCgpa}
              onChange={(e) => setForm({ ...form, minCgpa: e.target.value })}
              required
            />
          </div>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "var(--space-md)",
          }}
        >
          <div className="form-group">
            <label className="form-label">Stipend (₹/month)</label>
            <input
              type="number"
              className="form-input"
              value={form.stipend}
              onChange={(e) => setForm({ ...form, stipend: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Duration (weeks)</label>
            <input
              type="number"
              className="form-input"
              value={form.durationWeeks}
              onChange={(e) =>
                setForm({ ...form, durationWeeks: e.target.value })
              }
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Deadline</label>
            <input
              type="date"
              className="form-input"
              value={form.applicationDeadline}
              onChange={(e) =>
                setForm({ ...form, applicationDeadline: e.target.value })
              }
              required
            />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            className="form-textarea"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          ></textarea>
        </div>
      </ModalPortal>
    </div>
  );
}

export default StationOpportunities;

import { useState, useEffect } from "react";
import { adminAPI } from "../../api/axios";
import { Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { SkeletonDashboard } from "../../components/ui/Skeleton";
import { ModalPortal } from "../../components/common/ModalPortal";

function FacultyAssignment() {
  const [faculty, setFaculty] = useState([]);
  const [stations, setStations] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ facultyId: "", stationId: "" });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [fRes, sRes, aRes] = await Promise.all([
        adminAPI.getFaculty(),
        adminAPI.getStations(),
        adminAPI.getFacultyAssignments(),
      ]);
      setFaculty(fRes.data.faculty);
      setStations(sRes.data.stations.filter((s) => s.isApproved));
      setAssignments(aRes.data.assignments);
    } catch {
      toast.error("Failed to load");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.assignFacultyToStation(form);
      toast.success("Assignment created");
      setShowModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this assignment?")) return;
    try {
      await adminAPI.removeFacultyAssignment(id);
      toast.success("Removed");
      fetchData();
    } catch {
      toast.error("Failed");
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
          <h1>Faculty Assignment</h1>
          <p>Assign faculty evaluators to stations</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> New Assignment
        </button>
      </div>

      {assignments.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <p>No assignments yet</p>
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Faculty</th>
                <th>Department</th>
                <th>Station</th>
                <th>Location</th>
                <th>Assigned</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((a) => (
                <tr key={a.id}>
                  <td>
                    <strong>{a.faculty?.name}</strong>
                  </td>
                  <td>{a.faculty?.department}</td>
                  <td>{a.station?.name}</td>
                  <td>{a.station?.location}</td>
                  <td className="text-sm text-muted">
                    {new Date(a.assignedAt).toLocaleDateString()}
                  </td>
                  <td>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleDelete(a.id)}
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
        title="New Assignment"
        submitLabel="Assign"
        onSubmit={handleSubmit}
      >
        <div className="form-group">
          <label className="form-label">Faculty</label>
          <select
            className="form-select"
            value={form.facultyId}
            onChange={(e) => setForm({ ...form, facultyId: e.target.value })}
            required
          >
            <option value="">Select faculty</option>
            {faculty.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} - {f.department}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Station</label>
          <select
            className="form-select"
            value={form.stationId}
            onChange={(e) => setForm({ ...form, stationId: e.target.value })}
            required
          >
            <option value="">Select station</option>
            {stations.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} - {s.location}
              </option>
            ))}
          </select>
        </div>
      </ModalPortal>
    </div>
  );
}

export default FacultyAssignment;

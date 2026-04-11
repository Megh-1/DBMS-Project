import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { moderatorAPI } from "../../api/axios";

function ModeratorFaculty() {
  const [faculty, setFaculty] = useState([]);

  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        const res = await moderatorAPI.getFaculty();
        setFaculty(res.data.faculty);
      } catch (error) {
        toast.error("Failed to load faculty");
      }
    };

    fetchFaculty();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Faculty</h1>
        <p>Read-only visibility into all faculty records.</p>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Employee ID</th>
              <th>Department</th>
              <th>Email</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {faculty.map((member) => (
              <tr key={member.id}>
                <td>{member.name}</td>
                <td>{member.employeeId}</td>
                <td>{member.department}</td>
                <td>{member.user?.email}</td>
                <td>
                  <span
                    className={`badge ${member.user?.isActive ? "badge-success" : "badge-error"}`}
                  >
                    {member.user?.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ModeratorFaculty;

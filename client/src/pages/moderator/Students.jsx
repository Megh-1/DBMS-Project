import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { moderatorAPI } from "../../api/axios";

function ModeratorStudents() {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await moderatorAPI.getStudents();
        setStudents(res.data.students);
      } catch (error) {
        toast.error("Failed to load students");
      }
    };

    fetchStudents();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Students</h1>
        <p>Read-only view of student records and activity.</p>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Roll Number</th>
              <th>Department</th>
              <th>CGPA</th>
              <th>Email</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id}>
                <td>{student.name}</td>
                <td>{student.rollNumber}</td>
                <td>{student.department}</td>
                <td>{student.cgpa}</td>
                <td>{student.user?.email}</td>
                <td>
                  <span
                    className={`badge ${student.user?.isActive ? "badge-success" : "badge-error"}`}
                  >
                    {student.user?.isActive ? "Active" : "Inactive"}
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

export default ModeratorStudents;

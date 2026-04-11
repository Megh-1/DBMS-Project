import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { moderatorAPI } from "../../api/axios";

function ModeratorStations() {
  const [stations, setStations] = useState([]);

  useEffect(() => {
    const fetchStations = async () => {
      try {
        const res = await moderatorAPI.getStations();
        setStations(res.data.stations);
      } catch (error) {
        toast.error("Failed to load stations");
      }
    };

    fetchStations();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Stations</h1>
        <p>Read-only listing of all station records.</p>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Location</th>
              <th>Status</th>
              <th>Mentors</th>
              <th>Opportunities</th>
            </tr>
          </thead>
          <tbody>
            {stations.map((station) => (
              <tr key={station.id}>
                <td>{station.name}</td>
                <td>{station.type}</td>
                <td>{station.location}</td>
                <td>
                  <span
                    className={`badge ${station.isApproved ? "badge-success" : "badge-warning"}`}
                  >
                    {station.isApproved ? "Approved" : "Pending"}
                  </span>
                </td>
                <td>{station.mentors?.length ?? 0}</td>
                <td>{station._count?.opportunities ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ModeratorStations;

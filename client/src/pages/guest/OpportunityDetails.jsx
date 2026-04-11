import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarClock, Clock, MapPin } from "lucide-react";
import toast from "react-hot-toast";
import { guestAPI } from "../../api/axios";

function GuestOpportunityDetails() {
  const { id } = useParams();
  const [opportunity, setOpportunity] = useState(null);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await guestAPI.getOpportunityDetails(id);
        setOpportunity(res.data.opportunity);
      } catch (error) {
        toast.error("Failed to load opportunity details");
      }
    };

    fetchDetails();
  }, [id]);

  if (!opportunity) {
    return null;
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>{opportunity.title}</h1>
        <p>{opportunity.station?.name}</p>
      </div>

      <div className="card">
        <div
          style={{
            display: "flex",
            gap: "var(--space-md)",
            flexWrap: "wrap",
            marginBottom: "var(--space-md)",
          }}
        >
          <span className="badge badge-primary">
            {opportunity.type.replaceAll("_", " ")}
          </span>
          <span
            className={`badge ${opportunity.isExpired ? "badge-error" : "badge-success"}`}
          >
            {opportunity.isExpired ? "Expired" : "Open"}
          </span>
        </div>

        <p>{opportunity.description || "No description available."}</p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "var(--space-md)",
            marginTop: "var(--space-lg)",
          }}
        >
          <div>
            <strong>Location</strong>
            <p className="text-muted" style={{ marginTop: 6 }}>
              <MapPin size={14} style={{ verticalAlign: "text-top" }} />{" "}
              {opportunity.station?.location}
            </p>
          </div>

          <div>
            <strong>Duration</strong>
            <p className="text-muted" style={{ marginTop: 6 }}>
              <Clock size={14} style={{ verticalAlign: "text-top" }} />{" "}
              {opportunity.durationWeeks} weeks
            </p>
          </div>

          <div>
            <strong>Deadline</strong>
            <p className="text-muted" style={{ marginTop: 6 }}>
              <CalendarClock size={14} style={{ verticalAlign: "text-top" }} />{" "}
              {new Date(opportunity.applicationDeadline).toLocaleDateString()}
            </p>
          </div>

          <div>
            <strong>Minimum CGPA</strong>
            <p className="text-muted" style={{ marginTop: 6 }}>
              {opportunity.minCgpa}
            </p>
          </div>
        </div>

        <div
          className="mt-lg"
          style={{ display: "flex", gap: "var(--space-sm)", flexWrap: "wrap" }}
        >
          <Link to="/guest/opportunities" className="btn btn-secondary">
            Back to opportunities
          </Link>
          <button className="btn btn-ghost" disabled>
            Login or Register to Apply
          </button>
        </div>
      </div>
    </div>
  );
}

export default GuestOpportunityDetails;

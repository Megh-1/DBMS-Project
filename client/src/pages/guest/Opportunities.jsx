import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, DollarSign, MapPin, Search } from "lucide-react";
import toast from "react-hot-toast";
import { guestAPI } from "../../api/axios";

function GuestOpportunities() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: "", search: "" });

  useEffect(() => {
    const fetchOpportunities = async () => {
      try {
        const res = await guestAPI.getOpportunities(filters);
        setOpportunities(res.data.opportunities);
      } catch (error) {
        toast.error("Failed to load opportunities");
      } finally {
        setLoading(false);
      }
    };

    fetchOpportunities();
  }, [filters]);

  const formatType = (type) => type.replaceAll("_", " ");

  return (
    <div>
      <div className="page-header">
        <h1>Guest Opportunities</h1>
        <p>Read-only view of all currently published opportunities.</p>
      </div>

      <div className="card mb-lg">
        <div
          style={{ display: "flex", gap: "var(--space-md)", flexWrap: "wrap" }}
        >
          <div style={{ flex: 1, minWidth: 220, position: "relative" }}>
            <Search
              size={16}
              style={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--color-text-muted)",
              }}
            />
            <input
              className="form-input"
              placeholder="Search opportunities"
              value={filters.search}
              onChange={(event) =>
                setFilters((prev) => ({ ...prev, search: event.target.value }))
              }
              style={{ paddingLeft: 36 }}
            />
          </div>

          <select
            className="form-select"
            style={{ minWidth: 220 }}
            value={filters.type}
            onChange={(event) =>
              setFilters((prev) => ({ ...prev, type: event.target.value }))
            }
          >
            <option value="">All types</option>
            <option value="PS1">PS1</option>
            <option value="PS2">PS2</option>
            <option value="SUMMER_INTERNSHIP">Summer Internship</option>
          </select>
        </div>
      </div>

      {loading ? null : opportunities.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <p>No opportunities found.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "var(--space-md)" }}>
          {opportunities.map((opportunity) => (
            <div key={opportunity.id} className="card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "var(--space-md)",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ flex: 1, minWidth: 240 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <h3 style={{ margin: 0 }}>{opportunity.title}</h3>
                    <span className="badge badge-primary">
                      {formatType(opportunity.type)}
                    </span>
                    <span
                      className={`badge ${opportunity.isExpired ? "badge-error" : "badge-success"}`}
                    >
                      {opportunity.isExpired ? "Expired" : "Open"}
                    </span>
                  </div>

                  <p
                    className="text-muted"
                    style={{ marginTop: "var(--space-sm)" }}
                  >
                    {opportunity.station?.name}
                  </p>

                  <div
                    style={{
                      display: "flex",
                      gap: "var(--space-lg)",
                      flexWrap: "wrap",
                      marginTop: "var(--space-sm)",
                      color: "var(--color-text-secondary)",
                      fontSize: "var(--font-size-sm)",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <MapPin size={14} /> {opportunity.station?.location}
                    </span>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <Clock size={14} /> {opportunity.durationWeeks} weeks
                    </span>
                    {opportunity.stipend ? (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        <DollarSign size={14} /> INR {opportunity.stipend}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div style={{ minWidth: 200, textAlign: "right" }}>
                  <Link
                    to={`/guest/opportunities/${opportunity.id}`}
                    className="btn btn-secondary btn-sm"
                  >
                    View Details
                  </Link>
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ marginTop: "var(--space-sm)" }}
                    disabled
                  >
                    Login or Register to Apply
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default GuestOpportunities;

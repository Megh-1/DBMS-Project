import { useEffect, useState } from "react";
import { Building2, MapPin, Search } from "lucide-react";
import toast from "react-hot-toast";
import { guestAPI } from "../../api/axios";

function GuestStations() {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", location: "" });

  useEffect(() => {
    const fetchStations = async () => {
      try {
        const res = await guestAPI.getStations(filters);
        setStations(res.data.stations);
      } catch (error) {
        toast.error("Failed to load stations");
      } finally {
        setLoading(false);
      }
    };

    fetchStations();
  }, [filters]);

  return (
    <div>
      <div className="page-header">
        <h1>Stations</h1>
        <p>
          Browse all approved stations available in the current PS ecosystem.
        </p>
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
              placeholder="Search by station name or industry"
              value={filters.search}
              onChange={(event) =>
                setFilters((prev) => ({ ...prev, search: event.target.value }))
              }
              style={{ paddingLeft: 36 }}
            />
          </div>

          <input
            className="form-input"
            placeholder="Filter by location"
            value={filters.location}
            onChange={(event) =>
              setFilters((prev) => ({ ...prev, location: event.target.value }))
            }
            style={{ minWidth: 220 }}
          />
        </div>
      </div>

      {loading ? null : stations.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <p>No stations found for current filters.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "var(--space-md)" }}>
          {stations.map((station) => (
            <div key={station.id} className="card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "var(--space-md)",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <h3 style={{ marginBottom: "var(--space-xs)" }}>
                    {station.name}
                  </h3>
                  <p
                    className="text-muted"
                    style={{ marginBottom: "var(--space-sm)" }}
                  >
                    {station.industry || "General"}
                  </p>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      color: "var(--color-text-secondary)",
                      fontSize: "var(--font-size-sm)",
                    }}
                  >
                    <MapPin size={14} />
                    <span>{station.location}</span>
                  </div>
                </div>

                <div style={{ textAlign: "right", minWidth: 170 }}>
                  <span className="badge badge-info">
                    {station._count?.opportunities ?? 0} open roles
                  </span>
                  <div
                    style={{
                      marginTop: "var(--space-sm)",
                      color: "var(--color-text-muted)",
                      fontSize: "var(--font-size-sm)",
                    }}
                  >
                    <Building2
                      size={14}
                      style={{ verticalAlign: "text-top" }}
                    />{" "}
                    {station.type}
                  </div>
                </div>
              </div>

              {station.description && (
                <p
                  className="text-muted mt-md"
                  style={{ fontSize: "var(--font-size-sm)" }}
                >
                  {station.description.length > 220
                    ? `${station.description.substring(0, 220)}...`
                    : station.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default GuestStations;

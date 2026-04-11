import { useMemo } from "react";
import { ChevronRight, Menu } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const segmentLabels = {
  student: "Student",
  faculty: "Faculty",
  station: "Station",
  admin: "Admin",
  guest: "Guest",
  moderator: "Moderator",
  profile: "Profile",
  opportunities: "Opportunities",
  applications: "Applications",
  allocations: "Allocations",
  grades: "Grades",
  timelines: "Timelines",
  stations: "Stations",
  reports: "Reports",
  moderators: "Moderators",
  evaluations: "Evaluations",
  students: "Students",
  grading: "Grading",
  faculty: "Faculty",
};

function Navbar({ onMenuClick }) {
  const { user } = useAuth();
  const location = useLocation();

  const breadcrumbs = useMemo(() => {
    const segments = location.pathname.split("/").filter(Boolean);
    const labels = segments.map(
      (segment) => segmentLabels[segment] || segment.replace(/-/g, " "),
    );

    // Show Role > Dashboard for root workspace pages like /student, /faculty, /station, /admin
    if (
      segments.length === 1 &&
      ["student", "faculty", "station", "admin", "guest", "moderator"].includes(
        segments[0],
      )
    ) {
      return [labels[0], "Dashboard"];
    }

    return labels;
  }, [location.pathname]);

  const userName =
    user?.profile?.name || user?.email?.split("@")[0] || "Portal User";
  const avatarInitials = userName
    .split(" ")
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <nav className="navbar">
      <div className="navbar-breadcrumbs-wrap">
        <button
          className="btn btn-ghost mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation"
          type="button"
        >
          <Menu size={20} />
        </button>

        <div className="navbar-copy">
          <div className="navbar-app-name">PS Portal</div>
          <div className="navbar-breadcrumbs">
            {breadcrumbs.map((crumb, index) => (
              <div key={`${crumb}-${index}`} className="navbar-breadcrumb">
                {index > 0 && <ChevronRight size={14} />}
                <span>{crumb}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="navbar-profile">
        <div className="navbar-profile-copy">
          <strong>{userName}</strong>
          <span>{user?.email}</span>
          {user?.role === "GUEST" && (
            <span className="navbar-role-pill">Guest Mode</span>
          )}
        </div>
        <div className="navbar-avatar">{avatarInitials || "PS"}</div>
      </div>
    </nav>
  );
}

export default Navbar;

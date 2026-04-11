import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  Home,
  User,
  Briefcase,
  FileText,
  Award,
  Building2,
  Users,
  ClipboardCheck,
  Calendar,
  BarChart3,
  UserCheck,
  ShieldAlert,
  LogOut,
} from "lucide-react";

function Sidebar({ isOpen, onClose }) {
  const { user, isGuest, logout, exitGuest } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    if (isGuest) {
      exitGuest();
      navigate("/");
      return;
    }

    logout();
    navigate("/login");
  };

  const getNavItems = () => {
    switch (user?.role) {
      case "STUDENT":
        return [
          { path: "/student", icon: Home, label: "Dashboard", exact: true },
          { path: "/student/profile", icon: User, label: "Profile" },
          {
            path: "/student/opportunities",
            icon: Briefcase,
            label: "Opportunities",
          },
          {
            path: "/student/applications",
            icon: FileText,
            label: "Applications",
          },
          {
            path: "/student/allocations",
            icon: Building2,
            label: "Allocations",
          },
          { path: "/student/grades", icon: Award, label: "Grades" },
        ];
      case "FACULTY":
        return [
          { path: "/faculty", icon: Home, label: "Dashboard", exact: true },
          { path: "/faculty/stations", icon: Building2, label: "Stations" },
          { path: "/faculty/students", icon: Users, label: "Students" },
          {
            path: "/faculty/evaluations",
            icon: ClipboardCheck,
            label: "Evaluations",
          },
        ];
      case "STATION_MENTOR":
        return [
          { path: "/station", icon: Home, label: "Dashboard", exact: true },
          { path: "/station/profile", icon: Building2, label: "Profile" },
          {
            path: "/station/opportunities",
            icon: Briefcase,
            label: "Opportunities",
          },
          {
            path: "/station/applications",
            icon: FileText,
            label: "Applications",
          },
          { path: "/station/students", icon: Users, label: "Students" },
        ];
      case "ADMIN":
        return [
          { path: "/admin", icon: Home, label: "Dashboard", exact: true },
          { path: "/admin/timelines", icon: Calendar, label: "Timelines" },
          { path: "/admin/stations", icon: Building2, label: "Stations" },
          { path: "/admin/faculty", icon: UserCheck, label: "Faculty" },
          { path: "/admin/allocations", icon: Users, label: "Allocations" },
          { path: "/admin/grading", icon: Award, label: "Grading" },
          { path: "/admin/reports", icon: BarChart3, label: "Reports" },
          { path: "/admin/moderators", icon: ShieldAlert, label: "Moderators" },
        ];
      case "GUEST":
        return [
          { path: "/guest", icon: Home, label: "Dashboard", exact: true },
          { path: "/guest/stations", icon: Building2, label: "Stations" },
          {
            path: "/guest/opportunities",
            icon: Briefcase,
            label: "Opportunities",
          },
        ];
      case "MODERATOR":
        return [
          {
            path: "/moderator",
            icon: Home,
            label: "Dashboard",
            exact: true,
          },
          {
            path: "/moderator/stations",
            icon: Building2,
            label: "Stations",
          },
          { path: "/moderator/faculty", icon: UserCheck, label: "Faculty" },
          { path: "/moderator/students", icon: Users, label: "Students" },
          {
            path: "/moderator/reports",
            icon: ShieldAlert,
            label: "Reports",
          },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();
  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`}>
      <nav
        className="sidebar-nav sidebar-nav-simple"
        aria-label="Primary navigation"
      >
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.exact}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={onClose}
          >
            <span className="nav-link-icon">
              <item.icon size={18} />
            </span>
            <span className="nav-link-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <button
        className="btn btn-secondary sidebar-logout"
        onClick={handleLogout}
      >
        <LogOut size={16} />
        <span>{isGuest ? "Exit guest mode" : "Log out"}</span>
      </button>
    </aside>
  );
}

export default Sidebar;

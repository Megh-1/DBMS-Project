import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Welcome from "./pages/Welcome";

// Auth Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Student Pages
import StudentDashboard from "./pages/student/Dashboard";
import StudentProfile from "./pages/student/Profile";
import Opportunities from "./pages/student/Opportunities";
import Applications from "./pages/student/Applications";
import StudentAllocations from "./pages/student/Allocations";
import StudentGrades from "./pages/student/Grades";

// Faculty Pages
import FacultyDashboard from "./pages/faculty/Dashboard";
import FacultyStations from "./pages/faculty/Stations";
import FacultyStudents from "./pages/faculty/Students";
import Evaluations from "./pages/faculty/Evaluations";

// Station Pages
import StationDashboard from "./pages/station/Dashboard";
import StationProfile from "./pages/station/Profile";
import StationOpportunities from "./pages/station/Opportunities";
import StationApplications from "./pages/station/Applications";
import StationStudents from "./pages/station/Students";

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import Timelines from "./pages/admin/Timelines";
import Stations from "./pages/admin/Stations";
import FacultyAssignment from "./pages/admin/FacultyAssignment";
import Allocations from "./pages/admin/Allocations";
import GradingManagement from "./pages/admin/Grading";
import Reports from "./pages/admin/Reports";
import Moderators from "./pages/admin/Moderators";

// Guest Pages
import GuestDashboard from "./pages/guest/Dashboard";
import GuestStations from "./pages/guest/Stations";
import GuestOpportunities from "./pages/guest/Opportunities";
import GuestOpportunityDetails from "./pages/guest/OpportunityDetails";

// Moderator Pages
import ModeratorDashboard from "./pages/moderator/Dashboard";
import ModeratorStations from "./pages/moderator/Stations";
import ModeratorFaculty from "./pages/moderator/Faculty";
import ModeratorStudents from "./pages/moderator/Students";
import ModeratorReports from "./pages/moderator/Reports";

// Components
import ProtectedRoute from "./components/auth/ProtectedRoute";
import Layout from "./components/layout/Layout";

function getRoleRedirect(role) {
  const redirects = {
    STUDENT: "/student",
    FACULTY: "/faculty",
    STATION_MENTOR: "/station",
    ADMIN: "/admin",
    MODERATOR: "/moderator",
    GUEST: "/guest",
  };

  return redirects[role] || "/";
}

function HomeRoute() {
  const { isAuthenticated, isGuest, user } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={getRoleRedirect(user?.role)} replace />;
  }

  if (isGuest) {
    return <Navigate to="/guest" replace />;
  }

  return <Welcome />;
}

function GuestRoute({ children }) {
  const { isGuest, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-spinner" style={{ height: "100vh" }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (!isGuest) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={getRoleRedirect(user?.role)} replace />;
  }

  return children;
}

function App() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-spinner" style={{ height: "100vh" }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomeRoute />} />
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <Register />
          </PublicOnlyRoute>
        }
      />

      {/* Guest Routes */}
      <Route
        path="/guest"
        element={
          <GuestRoute>
            <Layout />
          </GuestRoute>
        }
      >
        <Route index element={<GuestDashboard />} />
        <Route path="stations" element={<GuestStations />} />
        <Route path="opportunities" element={<GuestOpportunities />} />
        <Route path="opportunities/:id" element={<GuestOpportunityDetails />} />
      </Route>

      {/* Student Routes */}
      <Route
        path="/student"
        element={
          <ProtectedRoute roles={["STUDENT"]}>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentDashboard />} />
        <Route path="profile" element={<StudentProfile />} />
        <Route path="opportunities" element={<Opportunities />} />
        <Route path="applications" element={<Applications />} />
        <Route path="allocations" element={<StudentAllocations />} />
        <Route path="grades" element={<StudentGrades />} />
      </Route>

      {/* Faculty Routes */}
      <Route
        path="/faculty"
        element={
          <ProtectedRoute roles={["FACULTY"]}>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<FacultyDashboard />} />
        <Route path="stations" element={<FacultyStations />} />
        <Route path="students" element={<FacultyStudents />} />
        <Route path="evaluations" element={<Evaluations />} />
      </Route>

      {/* Station Routes */}
      <Route
        path="/station"
        element={
          <ProtectedRoute roles={["STATION_MENTOR"]}>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StationDashboard />} />
        <Route path="profile" element={<StationProfile />} />
        <Route path="opportunities" element={<StationOpportunities />} />
        <Route path="applications" element={<StationApplications />} />
        <Route path="students" element={<StationStudents />} />
      </Route>

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="timelines" element={<Timelines />} />
        <Route path="stations" element={<Stations />} />
        <Route path="faculty" element={<FacultyAssignment />} />
        <Route path="allocations" element={<Allocations />} />
        <Route path="grading" element={<GradingManagement />} />
        <Route path="reports" element={<Reports />} />
        <Route path="moderators" element={<Moderators />} />
      </Route>

      {/* Moderator Routes */}
      <Route
        path="/moderator"
        element={
          <ProtectedRoute roles={["MODERATOR"]}>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ModeratorDashboard />} />
        <Route path="stations" element={<ModeratorStations />} />
        <Route path="faculty" element={<ModeratorFaculty />} />
        <Route path="students" element={<ModeratorStudents />} />
        <Route path="reports" element={<ModeratorReports />} />
      </Route>

      {/* Redirects */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";

import CitizenDashboard from "./pages/citizen/CitizenDashboard";
import ReportIssue from "./pages/citizen/ReportIssue";
import MyComplaints from "./pages/citizen/MyComplaints";

import MunicipalOverview from "./pages/municipal/MunicipalOverview";
import AllComplaints from "./pages/municipal/AllComplaints";
import AssignDepartments from "./pages/municipal/AssignDepartments";

import ElectricianTasks from "./pages/electrician/ElectricianTasks";
import ElectricianCompleted from "./pages/electrician/ElectricianCompleted";

import FieldworkerTasks from "./pages/fieldworker/FieldworkerTasks";
import FieldworkerCompleted from "./pages/fieldworker/FieldworkerCompleted";
import PublicMap from "./pages/PublicMap";
import InfoPage from "./pages/InfoPage";
import NotFound from "./pages/NotFound";

const ROLE_HOME = {
  citizen: "/citizen",
  municipal: "/municipal",
  electrician: "/electrician",
  fieldworker: "/fieldworker",
};

function ProtectedRoute({ allow, children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (allow && !allow.includes(user.role)) return <Navigate to={ROLE_HOME[user.role]} replace />;
  return children;
}

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return null;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={ROLE_HOME[user.role]} replace /> : <Login />} />
      <Route path="/map" element={<PublicMap />} />
      <Route path="/" element={<Navigate to={user ? ROLE_HOME[user.role] : "/login"} replace />} />

      {/* Citizen */}
      <Route path="/citizen" element={<ProtectedRoute allow={["citizen"]}><CitizenDashboard /></ProtectedRoute>} />
      <Route path="/citizen/report" element={<ProtectedRoute allow={["citizen"]}><ReportIssue /></ProtectedRoute>} />
      <Route path="/citizen/complaints" element={<ProtectedRoute allow={["citizen"]}><MyComplaints /></ProtectedRoute>} />
      <Route path="/citizen/map" element={<ProtectedRoute allow={["citizen"]}><PublicMap /></ProtectedRoute>} />

      {/* Municipal Admin */}
      <Route path="/municipal" element={<ProtectedRoute allow={["municipal"]}><MunicipalOverview /></ProtectedRoute>} />
      <Route path="/municipal/issues" element={<ProtectedRoute allow={["municipal"]}><AllComplaints /></ProtectedRoute>} />
      <Route path="/municipal/assign" element={<ProtectedRoute allow={["municipal"]}><AssignDepartments /></ProtectedRoute>} />
      <Route path="/municipal/map" element={<ProtectedRoute allow={["municipal"]}><PublicMap /></ProtectedRoute>} />

      {/* Electrician */}
      <Route path="/electrician" element={<ProtectedRoute allow={["electrician"]}><ElectricianTasks /></ProtectedRoute>} />
      <Route path="/electrician/completed" element={<ProtectedRoute allow={["electrician"]}><ElectricianCompleted /></ProtectedRoute>} />

      {/* Field Worker */}
      <Route path="/fieldworker" element={<ProtectedRoute allow={["fieldworker"]}><FieldworkerTasks /></ProtectedRoute>} />
      <Route path="/fieldworker/completed" element={<ProtectedRoute allow={["fieldworker"]}><FieldworkerCompleted /></ProtectedRoute>} />

      {/* Static informational pages */}
      <Route path="/about" element={<InfoPage page="about" />} />
      <Route path="/help" element={<InfoPage page="help" />} />
      <Route path="/accessibility" element={<InfoPage page="accessibility" />} />
      <Route path="/privacy" element={<InfoPage page="privacy" />} />
      <Route path="/terms" element={<InfoPage page="terms" />} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

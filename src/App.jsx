import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell";
import { useAuth } from "./context/AuthContext";
import { getRoleHome } from "./utils/roles";
import Landing from "./pages/Landing";
import InfoPage from "./pages/InfoPage";
import NotFound from "./pages/NotFound";

// Everything behind the first page loads when it is opened. The map library alone is larger than
// the rest of the app, and most visits never need it.
const PublicMap = lazy(() => import("./pages/PublicMap"));
const CitizenDashboard = lazy(() => import("./pages/citizen/CitizenDashboard"));
const ReportIssue = lazy(() => import("./pages/citizen/ReportIssue"));
const MyComplaints = lazy(() => import("./pages/citizen/MyComplaints"));
const MunicipalOverview = lazy(() => import("./pages/municipal/MunicipalOverview"));
const AllComplaints = lazy(() => import("./pages/municipal/AllComplaints"));
const AssignDepartments = lazy(() => import("./pages/municipal/AssignDepartments"));
const WorkerTasks = lazy(() => import("./pages/worker/WorkerTasks"));
const CompletedJobs = lazy(() => import("./pages/worker/CompletedJobs"));

function Only({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={getRoleHome(user.role)} replace />;
  return children;
}

const PAGES = {
  citizen: { "": <CitizenDashboard />, report: <ReportIssue />, complaints: <MyComplaints />, map: <PublicMap /> },
  municipal: { "": <MunicipalOverview />, issues: <AllComplaints />, assign: <AssignDepartments />, map: <PublicMap /> },
  electrician: { "": <WorkerTasks />, completed: <CompletedJobs /> },
  fieldworker: { "": <WorkerTasks />, completed: <CompletedJobs /> },
};

const INFO_PAGES = ["about", "help", "accessibility", "privacy", "terms"];

export default function App() {
  const { user } = useAuth();
  const home = user ? getRoleHome(user.role) : "/login";

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Navigate to={home} replace />} />
        <Route path="/login" element={user ? <Navigate to={home} replace /> : <Landing />} />
        <Route path="/map" element={<PublicMap />} />
        {Object.entries(PAGES).flatMap(([role, pages]) =>
          Object.entries(pages).map(([path, page]) => (
            <Route key={`${role}/${path}`} path={`/${role}/${path}`} element={<Only role={role}>{page}</Only>} />
          ))
        )}
        {INFO_PAGES.map((page) => (
          <Route key={page} path={`/${page}`} element={<InfoPage page={page} />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

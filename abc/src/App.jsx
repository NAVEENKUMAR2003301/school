import { lazy, Suspense } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import Layout from "./components/Layout.jsx";
import PageTransition from "./components/PageTransition.jsx";
import Home from "./pages/Home.jsx";
import Attendance from "./pages/Attendance.jsx";
import ClassAttendance from "./pages/ClassAttendance.jsx";
import TeacherSetup from "./pages/TeacherSetup.jsx";
import HeartOfSchool from "./pages/HeartOfSchool.jsx";
import StudentAdmin from "./pages/StudentAdmin.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AttendanceAdmin from "./pages/AttendanceAdmin.jsx";
import TeacherAdmin from "./pages/TeacherAdmin.jsx";
import SettingsAdmin from "./pages/SettingsAdmin.jsx";
import ClassHome from "./pages/ClassHome.jsx";

const MediaAdmin = lazy(() => import("./pages/MediaAdmin.jsx"));

const P = ({ children }) => <PageTransition>{children}</PageTransition>;

export default function App() {
  const location = useLocation();
  return (
    <Layout>
      <AnimatePresence mode="wait" initial={false} onExitComplete={() => window.scrollTo(0, 0)}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<P><Home /></P>} />
          <Route path="/attendance" element={<P><Attendance /></P>} />
          <Route path="/class/:classId" element={<P><ClassHome /></P>} />
          <Route path="/attendance/:classId" element={<P><ClassAttendance /></P>} />
          <Route path="/setup" element={<P><TeacherSetup /></P>} />
          <Route path="/heart" element={<P><HeartOfSchool /></P>} />

          {/* ── HM Admin ───────────────────────────── */}
          <Route path="/admin" element={<P><AdminDashboard /></P>} />
          <Route path="/admin/students" element={<P><StudentAdmin /></P>} />
          <Route path="/admin/attendance" element={<P><AttendanceAdmin /></P>} />
          <Route path="/admin/teachers" element={<P><TeacherAdmin /></P>} />
          <Route path="/admin/settings" element={<P><SettingsAdmin /></P>} />
          <Route path="/admin/photos" element={<Suspense fallback={null}><P><MediaAdmin /></P></Suspense>} />
          <Route path="*" element={<p className="p-16 text-center font-bold">404 · <Link to="/" className="text-indigo-600">Home</Link></p>} />
        </Routes>
      </AnimatePresence>
    </Layout>
  );
}
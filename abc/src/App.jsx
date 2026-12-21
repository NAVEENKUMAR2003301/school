import { Routes, Route, useLocation } from "react-router-dom";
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

const P = ({ children }) => <PageTransition>{children}</PageTransition>;

export default function App() {
  const location = useLocation();
  return (
    <Layout>
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<P><Home /></P>} />
          <Route path="/attendance" element={<P><Attendance /></P>} />
          <Route path="/attendance/:classId" element={<P><ClassAttendance /></P>} />
          <Route path="/setup" element={<P><TeacherSetup /></P>} />
          <Route path="/heart" element={<P><HeartOfSchool /></P>} />

          {/* ── HM Admin ───────────────────────────── */}
          <Route path="/admin" element={<P><AdminDashboard /></P>} />
          <Route path="/admin/students" element={<P><StudentAdmin /></P>} />
          <Route path="/admin/attendance" element={<P><AttendanceAdmin /></P>} />
          <Route path="/admin/teachers" element={<P><TeacherAdmin /></P>} />
          <Route path="/admin/settings" element={<P><SettingsAdmin /></P>} />
        </Routes>
      </AnimatePresence>
    </Layout>
  );
}
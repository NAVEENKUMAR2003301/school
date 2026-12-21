import { apiRequest } from "./client.js";

export const api = {
  // Public
  listClasses: () => apiRequest("/classes"),

  // Auth
  teacherLogin: (classId, password) =>
    apiRequest("/auth/teacher/login", { method: "POST", body: { classId, password } }),
  hmLogin: (password) =>
    apiRequest("/auth/hm/login", { method: "POST", body: { password } }),
  refresh: (refreshToken) =>
    apiRequest("/auth/refresh", { method: "POST", body: { refreshToken } }),

  // Teachers
  updateTeacher: (classId, payload) =>
    apiRequest(`/teachers/${classId}`, { method: "PUT", body: payload }),
  resetTeacherPassword: (classId, newPassword, token) =>
    apiRequest(`/teachers/${classId}/reset`, {
      method: "POST",
      body: { newPassword },
      token,
    }),

  // Students
  getStudents: (classId, token) => apiRequest(`/students/${classId}`, { token }),
  createStudent: (payload, token) =>
    apiRequest(`/students`, { method: "POST", body: payload, token }),
  updateStudent: (id, payload, token) =>
    apiRequest(`/students/${id}`, { method: "PUT", body: payload, token }),
  deleteStudent: (id, token) =>
    apiRequest(`/students/${id}`, { method: "DELETE", token }),

  // Attendance
  getAttendance: (date, classId, token) =>
    apiRequest(`/attendance/${date}/${classId}`, { token }),
  saveAttendance: (date, classId, records, token) =>
    apiRequest(`/attendance/${date}/${classId}`, {
      method: "PUT",
      body: { records },
      token,
    }),
  deleteAttendance: (date, classId, token) =>
    apiRequest(`/attendance/${date}/${classId}`, { method: "DELETE", token }),
  getAttendanceSummary: (date, token) =>
    apiRequest(`/attendance/${date}`, { token }),

  // Settings
  changeHmPassword: (currentPassword, newPassword, token) =>
    apiRequest(`/settings/hm-password`, {
      method: "PUT",
      body: { currentPassword, newPassword },
      token,
    }),
  getAuditLogs: (token) => apiRequest(`/settings/audit`, { token }),

  // ── 🖼️ Uploads (Cloudinary) ──────────────────────────────
  uploadStudentPhoto: (studentId, file, token) => {
    const fd = new FormData();
    fd.append("photo", file);
    return apiRequest(`/upload/student/${studentId}`, {
      method: "POST",
      body: fd,
      token,
    });
  },
  deleteStudentPhoto: (studentId, token) =>
    apiRequest(`/upload/student/${studentId}`, { method: "DELETE", token }),

  uploadTeacherPhoto: (classId, file, token) => {
    const fd = new FormData();
    fd.append("photo", file);
    return apiRequest(`/upload/teacher/${classId}`, {
      method: "POST",
      body: fd,
      token,
    });
  },
  deleteTeacherPhoto: (classId, token) =>
    apiRequest(`/upload/teacher/${classId}`, { method: "DELETE", token }),
};
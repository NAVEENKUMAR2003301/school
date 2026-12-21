import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "../context/AppContext.jsx";
import { api } from "../api/index.js";
import { Icon } from "../components/Icons.jsx";
import Modal from "../components/Modal.jsx";
import Avatar from "../components/Avatar.jsx";
import ImageUpload from "../components/ImageUpload.jsx";
import { classLabel } from "../utils/format.js";

export default function TeacherAdmin() {
  const { t, lang, hmToken, hmAuth, refreshClasses } = useApp();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ en: "", ta: "", pwd: "" });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [photoTarget, setPhotoTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/teachers", {
        headers: { Authorization: `Bearer ${hmToken}` },
      }).then((r) => r.json());
      setTeachers(res.teachers || []);
    } catch (e) {
      setMsg(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hmAuth) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hmAuth]);

  const openEdit = (tc) => {
    setEditing(tc.classId);
    setForm({ en: tc.name?.en || "", ta: tc.name?.ta || "", pwd: "" });
    setMsg("");
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const payload = { name: { en: form.en.trim(), ta: form.ta.trim() } };
      if (form.pwd) payload.newPassword = form.pwd;
      await fetch(`/api/teachers/${editing}/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${hmToken}` },
        body: JSON.stringify(payload),
      });
      await load();
      await refreshClasses();
      setEditing(null);
      setMsg(t("saved"));
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  };

  const handlePhotoUpload = async (file) => {
    if (!photoTarget) return;
    const res = await api.uploadTeacherPhoto(photoTarget.classId, file, hmToken);
    setTeachers((prev) =>
      prev.map((tc) => (tc.classId === photoTarget.classId ? { ...tc, ...res.teacher } : tc))
    );
    setPhotoTarget({ ...photoTarget, ...res.teacher });
    await refreshClasses();
  };

  const handlePhotoRemove = async () => {
    if (!photoTarget) return;
    await api.deleteTeacherPhoto(photoTarget.classId, hmToken);
    const updated = { ...photoTarget, photo: { url: "", publicId: "" } };
    setTeachers((prev) =>
      prev.map((tc) => (tc.classId === updated.classId ? updated : tc))
    );
    setPhotoTarget(updated);
    await refreshClasses();
  };

  if (!hmAuth) return <p className="p-8 text-center text-sm">{t("hmLogin")}</p>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <h1 className="text-2xl font-extrabold sm:text-3xl">{t("teacherAdminTitle")}</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        {t("teacherAdminSub")}
      </p>

      {msg && (
        <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
          {msg}
        </p>
      )}

      {loading ? (
        <p className="mt-8 text-center text-sm text-slate-400">Loading…</p>
      ) : (
        <motion.ul
          className="mt-5 space-y-2"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }}
        >
          {teachers.map((tc) => (
            <motion.li
              key={tc.classId}
              variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
            >
              {/* Photo button */}
              <motion.button
                whileTap={{ scale: 0.92 }}
                whileHover={{ scale: 1.05 }}
                onClick={() => setPhotoTarget(tc)}
                className="relative shrink-0"
                title={t("changePhoto")}
              >
                <Avatar
                  name={tc.name?.[lang] || tc.name?.en || `Class ${tc.classId}`}
                  photo={tc.photo?.url}
                  size="lg"
                />
                <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-indigo-600 text-white shadow-md">
                  <Icon name="camera" className="h-3 w-3" />
                </span>
              </motion.button>

              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-extrabold text-white">
                {tc.classId}
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">{classLabel(tc.classId, lang)}</p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {tc.name?.[lang] || tc.name?.en || "—"}
                </p>
                {tc.lockedUntil && new Date(tc.lockedUntil) > new Date() && (
                  <p className="mt-0.5 inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                    <Icon name="lock" className="h-3 w-3" />
                    {t("locked")}
                  </p>
                )}
              </div>

              <button
                onClick={() => openEdit(tc)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Icon name="edit" className="h-3.5 w-3.5" />
                {t("resetPassword")}
              </button>
            </motion.li>
          ))}
        </motion.ul>
      )}

      {/* Edit teacher modal */}
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={t("resetPassword")}
        subtitle={editing ? classLabel(editing, lang) : ""}
      >
        <form onSubmit={save} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-400">
              {t("teacherNameEn")}
            </label>
            <input
              value={form.en}
              onChange={(e) => setForm({ ...form, en: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-400">
              {t("teacherNameTa")}
            </label>
            <input
              value={form.ta}
              onChange={(e) => setForm({ ...form, ta: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-400">
              {t("newPassword")} {t("optional")}
            </label>
            <input
              type="password"
              value={form.pwd}
              onChange={(e) => setForm({ ...form, pwd: e.target.value })}
              placeholder={t("enterPassword")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {busy ? "…" : t("save")}
          </button>
        </form>
      </Modal>

      {/* Photo upload modal */}
      <Modal
        open={!!photoTarget}
        onClose={() => setPhotoTarget(null)}
        title={t("changePhoto")}
        subtitle={photoTarget ? classLabel(photoTarget.classId, lang) : ""}
      >
        {photoTarget && (
          <div className="flex flex-col items-center gap-4 py-2">
            <ImageUpload
              currentUrl={photoTarget.photo?.url || ""}
              name={photoTarget.name?.[lang] || photoTarget.name?.en || `Class ${photoTarget.classId}`}
              size="xl"
              onUpload={handlePhotoUpload}
              onRemove={handlePhotoRemove}
              labels={{
                drop: t("dropImage"),
                replace: t("tapToReplace"),
                remove: t("removePhoto"),
                uploading: t("uploading"),
                success: t("uploaded"),
                errorType: t("errorImageType"),
                errorSize: t("errorImageSize"),
                errorGeneric: t("errorImageGeneric"),
              }}
            />
            <p className="max-w-xs text-center text-[11px] text-slate-400">
              {t("photoHint")}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/AppContext.jsx";
import { api } from "../api/index.js";
import { Icon } from "../components/Icons.jsx";
import Modal from "../components/Modal.jsx";
import Avatar from "../components/Avatar.jsx";
import ImageUpload from "../components/ImageUpload.jsx";
import { classLabel } from "../utils/format.js";

export default function StudentAdmin() {
  const { t, lang, hmToken, hmAuth } = useApp();
  const [classId, setClassId] = useState(1);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ roll: "", en: "", ta: "" });
  const [msg, setMsg] = useState("");
  const [photoTarget, setPhotoTarget] = useState(null); // student object for photo modal

  const load = async (cid) => {
    setLoading(true);
    try {
      const res = await api.getStudents(cid, hmToken);
      setStudents(res.students);
    } catch (e) {
      setMsg(e.message);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (hmAuth) load(classId); }, [classId, hmAuth]);

  const openCreate = () => {
    setEditing("new");
    setMsg("");
    setForm({ roll: "", en: "", ta: "" });
  };
  const openEdit = (s) => {
    setEditing(s._id);
    setMsg("");
    setForm({ roll: String(s.roll), en: s.name.en, ta: s.name.ta });
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing === "new") {
        await api.createStudent(
          { classId, roll: Number(form.roll), name: { en: form.en, ta: form.ta } },
          hmToken
        );
      } else {
        await api.updateStudent(
          editing,
          { roll: Number(form.roll), name: { en: form.en, ta: form.ta } },
          hmToken
        );
      }
      setEditing(null);
      await load(classId);
    } catch (e) {
      setMsg(e.message);
    }
  };

  const remove = async (s) => {
    if (!window.confirm(`${t("confirmDelete")} ${s.name[lang]}?`)) return;
    try {
      await api.deleteStudent(s._id, hmToken);
      await load(classId);
    } catch (e) { setMsg(e.message); }
  };

  const handlePhotoUpload = async (file) => {
    if (!photoTarget) return;
    const res = await api.uploadStudentPhoto(photoTarget._id, file, hmToken);
    setStudents((prev) =>
      prev.map((s) => (s._id === photoTarget._id ? res.student : s))
    );
    setPhotoTarget(res.student);
  };

  const handlePhotoRemove = async () => {
    if (!photoTarget) return;
    await api.deleteStudentPhoto(photoTarget._id, hmToken);
    const updated = { ...photoTarget, photo: { url: "", publicId: "" } };
    setStudents((prev) =>
      prev.map((s) => (s._id === updated._id ? updated : s))
    );
    setPhotoTarget(updated);
  };

  if (!hmAuth) return <p className="p-8 text-center text-sm">{t("hmLogin")}</p>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <h1 className="text-2xl font-extrabold">{t("studentAdminTitle")}</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t("studentAdminSub")}</p>

      <div className="mt-5 flex items-center gap-2">
        <select value={classId} onChange={(e) => setClassId(Number(e.target.value))}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-slate-950">
          {Array.from({ length: 8 }, (_, i) => i + 1).map((id) => (
            <option key={id} value={id}>{classLabel(id, lang)}</option>
          ))}
        </select>
        <motion.button whileTap={{ scale: 0.96 }} onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-600/25 transition-colors hover:bg-indigo-700">
          <Icon name="plus" className="h-3.5 w-3.5" />
          {t("addStudent")}
        </motion.button>
      </div>

      {msg && <p className="mt-3 text-xs text-rose-600">{msg}</p>}

      {loading ? (
        <ul className="mt-4 space-y-2">
          {[1, 2, 3, 4].map((n) => (
            <li key={n} className="h-16 animate-shimmer rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900" />
          ))}
        </ul>
      ) : (
        <motion.ul
          className="mt-4 space-y-2"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }}
        >
          <AnimatePresence>
            {students.map((s) => (
              <motion.li
                key={s._id}
                layout
                variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
                exit={{ opacity: 0, x: 40 }}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
              >
                {/* 📷 Photo button — clicks open the uploader */}
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => setPhotoTarget(s)}
                  className="relative shrink-0"
                  title={t("changePhoto")}
                >
                  <Avatar
                    name={s.name[lang]}
                    photo={s.photo?.url}
                    size="md"
                  />
                  <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-indigo-600 text-white shadow-md">
                    <Icon name="camera" className="h-3 w-3" />
                  </span>
                </motion.button>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{s.name[lang]}</p>
                  <p className="truncate text-[11px] text-slate-500">
                    #{s.roll} · {s.name[lang === "ta" ? "en" : "ta"]}
                  </p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => openEdit(s)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Icon name="edit" className="h-4 w-4" />
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => remove(s)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-rose-500 transition-colors hover:bg-rose-50 dark:hover:bg-rose-500/10"
                >
                  <Icon name="trash" className="h-4 w-4" />
                </motion.button>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

      {/* Edit form modal */}
      <Modal open={!!editing} onClose={() => setEditing(null)}
        title={editing === "new" ? t("addStudent") : t("editStudent")}
        subtitle={classLabel(classId, lang)}>
        <form onSubmit={save} className="space-y-3">
          <input required type="number" min={1} max={100} value={form.roll}
            onChange={(e) => setForm({ ...form, roll: e.target.value })}
            placeholder={t("rollNo")}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          <input required value={form.en}
            onChange={(e) => setForm({ ...form, en: e.target.value })}
            placeholder={t("nameEn")}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          <input value={form.ta}
            onChange={(e) => setForm({ ...form, ta: e.target.value })}
            placeholder={t("nameTa")}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          {msg && <p className="text-xs font-bold text-rose-600">{msg}</p>}
          <motion.button whileTap={{ scale: 0.97 }} type="submit"
            className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition-colors hover:bg-indigo-700">
            {t("save")}
          </motion.button>
        </form>
      </Modal>

      {/* 🖼️ Photo upload modal */}
      <Modal
        open={!!photoTarget}
        onClose={() => setPhotoTarget(null)}
        title={t("changePhoto")}
        subtitle={photoTarget ? `${photoTarget.name[lang]} · #${photoTarget.roll}` : ""}
      >
        {photoTarget && (
          <div className="flex flex-col items-center gap-4 py-2">
            <ImageUpload
              currentUrl={photoTarget.photo?.url || ""}
              name={photoTarget.name[lang]}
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
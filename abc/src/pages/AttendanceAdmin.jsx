import { useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { api } from "../api/index.js";
import { Icon } from "../components/Icons.jsx";
import { classLabel, prettyDate, todayISO } from "../utils/format.js";

export default function AttendanceAdmin() {
  const { t, lang, hmToken, hmAuth } = useApp();
  const [classId, setClassId] = useState(1);
  const [date, setDate] = useState(todayISO());
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [hasAny, setHasAny] = useState(false);
  const request = useRef(0);

  const load = async () => {
    setLoading(true);
    setMsg("");
    setStudents([]);
    setRecords({});
    setHasAny(false);
    const id = ++request.current;
    try {
      const res = await api.getAttendance(date, classId, hmToken);
      if (id !== request.current) return; // a newer date/class was picked
      setStudents(res.students || []);
      setRecords(res.records || {});
      const any = Object.values(res.records || {}).some(
        (r) => r.status === "present" || r.status === "absent"
      );
      setHasAny(any);
    } catch (e) {
      if (id === request.current) setMsg(e.message);
    } finally {
      if (id === request.current) setLoading(false);
    }
  };

  useEffect(() => {
    if (hmAuth) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId, date, hmAuth]);

  const setStatus = (sid, status) => {
    setRecords((prev) => {
      const cur = prev[sid] || {};
      const next = cur.status === status ? null : status;
      return { ...prev, [sid]: { ...cur, status: next } };
    });
  };

  const setRemarks = (sid, remarks) => {
    setRecords((prev) => ({ ...prev, [sid]: { ...(prev[sid] || {}), remarks } }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg("");
    try {
      await api.saveAttendance(date, classId, records, hmToken);
      setMsg(t("saved"));
      setHasAny(true);
    } catch (e) {
      setMsg(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(t("confirmDeleteAttendance"))) return;
    setSaving(true);
    setMsg("");
    try {
      await api.deleteAttendance(date, classId, hmToken);
      setRecords({});
      setHasAny(false);
      setMsg(t("saved"));
    } catch (e) {
      setMsg(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (!hmAuth) return <p className="p-8 text-center text-sm">{t("hmLogin")}</p>;

  const counts = students.reduce(
    (a, s) => {
      const st = records[s._id]?.status;
      if (st === "present") a.present++;
      else if (st === "absent") a.absent++;
      else a.notMarked++;
      return a;
    },
    { present: 0, absent: 0, notMarked: 0 }
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <h1 className="text-2xl font-extrabold sm:text-3xl">{t("attendanceAdminTitle")}</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        {t("attendanceAdminSub")}
      </p>

      {/* Controls */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <select
          value={classId}
          onChange={(e) => setClassId(Number(e.target.value))}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-slate-950"
        >
          {Array.from({ length: 8 }, (_, i) => i + 1).map((id) => (
            <option key={id} value={id}>
              {classLabel(id, lang)}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-slate-950"
        />
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {prettyDate(date, lang)}
        </span>
      </div>

      {/* Stats */}
      <div className="mt-4 flex gap-2 text-[11px] font-bold">
        <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
          {counts.present} P
        </span>
        <span className="rounded-lg bg-rose-50 px-2.5 py-1 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
          {counts.absent} A
        </span>
        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {counts.notMarked} —
        </span>
      </div>

      {msg && (
        <p className="mt-3 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
          {msg}
        </p>
      )}

      {loading ? (
        <p className="mt-8 text-center text-sm text-slate-400">Loading…</p>
      ) : (
        <ul className="mt-5 space-y-2">
          {students.map((s) => {
            const status = records[s._id]?.status;
            return (
              <li
                key={s._id}
                className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 sm:p-3.5"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-[11px] font-extrabold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {s.roll}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{s.name[lang]}</p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {s.name[lang === "ta" ? "en" : "ta"]}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <button
                      onClick={() => setStatus(s._id, "present")}
                      className={`grid h-9 w-9 place-items-center rounded-xl text-xs font-extrabold transition ${
                        status === "present"
                          ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                          : "bg-slate-100 text-slate-500 hover:bg-emerald-50 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      P
                    </button>
                    <button
                      onClick={() => setStatus(s._id, "absent")}
                      className={`grid h-9 w-9 place-items-center rounded-xl text-xs font-extrabold transition ${
                        status === "absent"
                          ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30"
                          : "bg-slate-100 text-slate-500 hover:bg-rose-50 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      A
                    </button>
                  </div>
                </div>
                {status && (
                  <input
                    value={records[s._id]?.remarks || ""}
                    onChange={(e) => setRemarks(s._id, e.target.value)}
                    placeholder={t("remarksPlaceholder")}
                    className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none transition focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* Actions */}
      <div className="mt-5 flex flex-wrap gap-2">
        <button
          onClick={handleSave}
          disabled={saving || loading || students.length === 0}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 disabled:opacity-60"
        >
          <Icon name="save" className="h-4 w-4" />
          {saving ? "…" : t("saveAttendance")}
        </button>
        {hasAny && (
          <button
            onClick={handleDelete}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-400"
          >
            <Icon name="trash" className="h-4 w-4" />
            {t("deleteAttendance")}
          </button>
        )}
      </div>
    </div>
  );
}
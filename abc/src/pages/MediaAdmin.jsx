import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { api } from "../api/index.js";
import { useMedia } from "../hooks/useMedia.js";
import { Icon } from "../components/Icons.jsx";
import ImageUpload from "../components/ImageUpload.jsx";
import { shrinkImage } from "../utils/image.js";

const field =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950";

/** HM page: school photos and headmaster profile, no code edits needed. */
export default function MediaAdmin() {
  const { t, hmToken, hmAuth } = useApp();
  const { gallery, hm, error, reload } = useMedia();
  const [name, setName] = useState({ en: "", ta: "" });
  const [caption, setCaption] = useState({ en: "", ta: "" });
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setName({ en: hm?.caption?.en || "", ta: hm?.caption?.ta || "" });
  }, [hm?.caption?.en, hm?.caption?.ta]);

  if (!hmAuth) {
    return (
      <p className="p-8 text-center text-sm">
        <Link to="/heart" className="font-bold text-indigo-600">{t("hmLogin")}</Link>
      </p>
    );
  }

  const saveName = async (e) => {
    e.preventDefault();
    try {
      await api.saveHmName(name, hmToken);
      await reload();
      setStatus(t("saved"));
    } catch (err) {
      setStatus(err.message);
    }
  };

  // Several photos can be picked or dropped at once; they upload one by one.
  const addPhotos = async (list) => {
    const files = [...list].filter((f) => f.type.startsWith("image/"));
    if (!files.length || busy) return;
    setBusy(true);
    let done = 0;
    const failed = [];
    for (const file of files) {
      setStatus(`${t("uploading")} ${done + failed.length + 1}/${files.length}`);
      try {
        await api.addGalleryPhoto(await shrinkImage(file), caption, hmToken);
        done++;
      } catch (err) {
        failed.push(`${file.name}: ${err.message}`);
      }
    }
    await reload();
    setStatus([`${t("uploaded")} ${done}/${files.length}`, ...failed].join(" · "));
    setCaption({ en: "", ta: "" });
    setBusy(false);
  };

  const remove = async (id) => {
    if (!window.confirm(t("confirmRemovePhoto"))) return;
    try {
      await api.deleteGalleryPhoto(id, hmToken);
      await reload();
    } catch (err) {
      setStatus(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold sm:text-3xl">{t("mediaAdminTitle")}</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t("mediaAdminSub")}</p>
      <Link to="/admin/teachers" className="mt-1 inline-block text-xs font-bold text-indigo-600 dark:text-indigo-400">
        {t("teacherPhotosLink")} →
      </Link>

      {(status || error) && (
        <p role="status" className="mt-3 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
          {status || error}
        </p>
      )}

      <section className="card mt-5 p-5">
        <h2 className="mb-4 text-sm font-extrabold uppercase text-slate-500">{t("hmTitle")}</h2>
        <div className="grid items-center gap-5 sm:grid-cols-[auto_1fr]">
          <ImageUpload
            currentUrl={hm?.url || ""}
            name={name.en || "HM"}
            size="xl"
            onUpload={async (file) => {
              await api.uploadHmPhoto(file, hmToken);
              await reload();
            }}
            onRemove={async () => {
              await api.deleteHmPhoto(hmToken);
              await reload();
            }}
            labels={{ drop: t("dropImage"), replace: t("tapToReplace"), uploading: t("uploading"), success: t("uploaded"), errorSize: t("errorImageSize") }}
          />
          <form onSubmit={saveName} className="space-y-2">
            <input className={field} maxLength={120} placeholder={t("nameEn")} value={name.en} onChange={(e) => setName({ ...name, en: e.target.value })} />
            <input className={field} maxLength={120} placeholder={t("nameTa")} value={name.ta} onChange={(e) => setName({ ...name, ta: e.target.value })} />
            <button className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white">{t("save")}</button>
          </form>
        </div>
      </section>

      <section className="card mt-5 p-5">
        <h2 className="mb-3 text-sm font-extrabold uppercase text-slate-500">{t("galleryTitle")}</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <input className={field} maxLength={120} placeholder={t("captionEn")} value={caption.en} onChange={(e) => setCaption({ ...caption, en: e.target.value })} />
          <input className={field} maxLength={120} placeholder={t("captionTa")} value={caption.ta} onChange={(e) => setCaption({ ...caption, ta: e.target.value })} />
        </div>
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            addPhotos(e.dataTransfer.files);
          }}
          className="mt-3 flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-indigo-300 p-8 text-center text-sm font-bold text-indigo-600 dark:border-indigo-500/40 dark:text-indigo-400"
        >
          <Icon name="camera" className="h-7 w-7" />
          {t("addPhotos")}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif"
            multiple
            disabled={busy}
            className="sr-only"
            onChange={(e) => {
              addPhotos([...e.target.files]);
              e.target.value = "";
            }}
          />
        </label>

        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {gallery.map((p) => (
            <li key={p.id} className="relative aspect-video overflow-hidden rounded-xl">
              <img src={p.url} alt={p.caption?.en || ""} className="h-full w-full object-cover" />
              <button
                aria-label={t("removePhoto")}
                onClick={() => remove(p.id)}
                className="absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-lg bg-rose-600 text-white shadow"
              >
                <Icon name="trash" className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

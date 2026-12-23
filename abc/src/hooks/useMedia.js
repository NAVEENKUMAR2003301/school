import { useCallback, useEffect, useState } from "react";
import { api } from "../api/index.js";

/** School gallery + headmaster profile. */
export function useMedia() {
  const [media, setMedia] = useState({ gallery: [], hm: null });
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      const data = await api.getMedia();
      setMedia({ gallery: data.gallery || [], hm: data.hm || null });
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...media, error, reload };
}

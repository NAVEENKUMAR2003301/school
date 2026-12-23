import { useState } from "react";
import { Icon } from "./Icons.jsx";

/** Large photo with a graceful placeholder while none has been uploaded. */
export default function Portrait({ src = "", alt = "", className = "" }) {
  const [failed, setFailed] = useState("");
  if (src && failed !== src) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(src)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={alt}
      className={`grid h-full w-full place-items-center bg-gradient-to-br from-indigo-600 to-violet-500 text-white/70 ${className}`}
    >
      <Icon name="user" className="h-1/3 w-1/3" />
    </div>
  );
}

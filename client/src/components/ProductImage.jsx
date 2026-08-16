import { useState } from "react";

export default function ProductImage({ src, className = "" }) {
  const [failed, setFailed] = useState(false);
  const isUrl = typeof src === "string" && /^https?:\/\//.test(src);

  if (isUrl && !failed) {
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        onError={() => setFailed(true)}
        className={`h-full w-full object-contain ${className}`}
      />
    );
  }

  return <span>{src && !isUrl ? src : "🛒"}</span>;
}

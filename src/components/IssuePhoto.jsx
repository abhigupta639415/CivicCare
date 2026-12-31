import { useState } from "react";
import { categoryArt } from "../utils/categories";

/** A report's photo. With no photo, or a link that no longer works, it shows a drawing of the problem. */
export default function IssuePhoto({ issue, src, alt = "", className = "", ...props }) {
  const [failed, setFailed] = useState(null);
  const wanted = src || issue.images?.[0] || issue.image;
  const isDrawing = !wanted || failed === wanted;

  return (
    <img
      src={isDrawing ? categoryArt(issue.category) : wanted}
      alt={isDrawing ? "" : alt}
      onError={isDrawing ? undefined : () => setFailed(wanted)}
      className={className}
      {...props}
    />
  );
}

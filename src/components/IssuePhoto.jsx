import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ImageOff } from "lucide-react";

/** One photograph. If it is missing or its link no longer works, it says so, or shows nothing if `isOptional`. */
export default function IssuePhoto({ src, alt = "", className, isOptional = false }) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(null);

  if (src && failed !== src) return <img src={src} alt={alt} className={className} onError={() => setFailed(src)} />;
  if (isOptional) return null;
  return (
    <span className="no-photo">
      <ImageOff size={18} strokeWidth={1.8} aria-hidden="true" />
      {t("photo.none")}
    </span>
  );
}

export const getPhotos = (issue) => (issue.images?.length ? issue.images : [issue.image].filter(Boolean));

/** All photographs of a complaint. Once it is resolved, the first one stands next to the finished work. */
export function IssuePhotos({ issue }) {
  const { t } = useTranslation();
  const photos = getPhotos(issue);
  const repair = issue.resolutionProof?.images?.[0];

  if (repair) {
    return (
      <div className="shots shots--pair">
        {[
          { key: "before", src: photos[0] },
          { key: "after", src: repair },
        ].map(({ key, src }) => (
          <figure key={key}>
            <figcaption>{t(`issue.${key}`)}</figcaption>
            <IssuePhoto src={src} alt={t(`issue.${key}Alt`)} />
          </figure>
        ))}
      </div>
    );
  }
  if (!photos.length) return <IssuePhoto />;
  return (
    <div className="shots">
      {photos.map((src, index) => (
        <IssuePhoto key={src} src={src} alt={t("photo.ofIssue", { title: issue.title, number: index + 1 })} />
      ))}
    </div>
  );
}

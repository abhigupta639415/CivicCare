import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Camera, ImagePlus, X } from "lucide-react";
import { settle } from "./Motion";

function AddTile({ icon: Icon, label, onPick, ...input }) {
  return (
    <label className="add-photo">
      <Icon size={24} strokeWidth={1.9} aria-hidden="true" />
      {label}
      <input
        type="file"
        accept="image/*"
        onChange={(event) => {
          onPick(event.target.files);
          event.target.value = "";
        }}
        {...input}
      />
    </label>
  );
}

/** Photos to send along. `withGallery` also offers pictures that were taken earlier. */
export default function PhotoPicker({ photos, onAdd, onRemove, isFull, withGallery = true }) {
  const { t } = useTranslation();
  return (
    <ul className="photos">
      <AnimatePresence mode="popLayout" initial={false}>
        {photos.map((photo, index) => (
          <m.li
            key={photo.id}
            layout
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7, transition: { duration: 0.15 } }}
            transition={settle}
          >
            <img src={photo.preview} alt={t("photo.alt", { number: index + 1 })} />
            <button type="button" onClick={() => onRemove(photo.id)} aria-label={t("photo.remove", { number: index + 1 })}>
              <X size={18} strokeWidth={2.25} aria-hidden="true" />
            </button>
          </m.li>
        ))}
        {!isFull && (
          <m.li key="camera" layout transition={settle} style={{ overflow: "visible" }}>
            <AddTile icon={Camera} label={t("photo.take")} onPick={onAdd} capture="environment" />
          </m.li>
        )}
        {!isFull && withGallery && (
          <m.li key="gallery" layout transition={settle} style={{ overflow: "visible" }}>
            <AddTile icon={ImagePlus} label={t("photo.choose")} onPick={onAdd} multiple />
          </m.li>
        )}
      </AnimatePresence>
    </ul>
  );
}

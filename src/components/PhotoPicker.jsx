import { useTranslation } from "react-i18next";
import { Camera, ImagePlus, X } from "lucide-react";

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
      {photos.map((photo, index) => (
        <li key={photo.id}>
          <img src={photo.preview} alt={t("photo.alt", { number: index + 1 })} />
          <button type="button" onClick={() => onRemove(photo.id)} aria-label={t("photo.remove", { number: index + 1 })}>
            <X size={18} strokeWidth={2.25} aria-hidden="true" />
          </button>
        </li>
      ))}
      {!isFull && (
        <li>
          <AddTile icon={Camera} label={t("photo.take")} onPick={onAdd} capture="environment" />
        </li>
      )}
      {!isFull && withGallery && (
        <li>
          <AddTile icon={ImagePlus} label={t("photo.choose")} onPick={onAdd} multiple />
        </li>
      )}
    </ul>
  );
}

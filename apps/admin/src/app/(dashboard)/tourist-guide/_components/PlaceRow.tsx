import { AdminImage } from "@/shared/components/admin-image";
import { useTranslations } from "next-intl";
import { Place } from "./types";

interface PlaceRowProps {
  place: Place;
  onEdit: (p: Place) => void;
  onDelete: (id: string) => void;
}

export function PlaceRow({ place, onEdit, onDelete }: PlaceRowProps) {
  const tc = useTranslations("common");

  return (
    <tr className="hover:bg-background-tertiary/50">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-background-tertiary rounded overflow-hidden flex-shrink-0">
            {place.imageUrl && (
              <AdminImage src={place.imageUrl} alt="" className="w-full h-full object-cover" />
            )}
          </div>
          <div>
            <p className="font-medium text-foreground">{place.name}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-sm text-foreground-secondary">{place.category?.name || "—"}</td>
      <td className="px-4 py-3 text-right">
        <div className="flex justify-end gap-2">
          <button
            onClick={() => onEdit(place)}
            className="rounded-lg border border-gold-500/40 bg-gold-500/10 px-4 py-2 text-sm font-medium text-gold-300 transition-colors hover:bg-gold-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
          >
            {tc("edit")}
          </button>
          <button
            onClick={() => onDelete(place.id)}
            className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            {tc("delete")}
          </button>
        </div>
      </td>
    </tr>
  );
}

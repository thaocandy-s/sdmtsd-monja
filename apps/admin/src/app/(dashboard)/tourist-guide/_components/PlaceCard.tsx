import { AdminImage } from "@/shared/components/admin-image";
import { useTranslations } from "next-intl";
import { Place } from "./types";

interface PlaceCardProps {
  place: Place;
  onEdit: (p: Place) => void;
  onDelete: (id: string) => void;
}

export function PlaceCard({ place, onEdit, onDelete }: PlaceCardProps) {
  const tc = useTranslations("common");

  return (
    <div className="bg-background-secondary border border-border rounded-lg p-4 flex flex-col gap-3 shadow-sm">
      <div className="flex gap-3">
        <div className="w-12 h-12 bg-background-tertiary rounded overflow-hidden flex-shrink-0">
          {place.imageUrl && (
            <AdminImage src={place.imageUrl} alt="" className="w-full h-full object-cover" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-foreground truncate">{place.name}</p>
          {place.category?.name && (
            <span className="inline-block text-xs bg-background-tertiary text-foreground-secondary px-2 py-0.5 rounded mt-1">
              {place.category.name}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end pt-2 border-t border-border/40">
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(place)}
            className="min-w-20 rounded-lg border border-gold-500/40 bg-gold-500/10 px-4 py-2.5 text-sm font-medium text-gold-300 transition-colors hover:bg-gold-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
          >
            {tc("edit")}
          </button>
          <button
            onClick={() => onDelete(place.id)}
            className="min-w-20 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            {tc("delete")}
          </button>
        </div>
      </div>
    </div>
  );
}

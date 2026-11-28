import { AdminImage } from "@/shared/components/admin-image";
import { useTranslations } from "next-intl";
import { Winner } from "./types";

interface WinnerListProps {
  winners: Winner[];
  onEdit: (winner: Winner) => void;
  onDelete: (id: string) => void;
}

export function WinnerList({ winners, onEdit, onDelete }: WinnerListProps) {
  const t = useTranslations("challenge");
  const tc = useTranslations("common");

  if (winners.length === 0) {
    return (
      <div className="bg-background-secondary border border-border rounded-lg p-12 text-center">
        <p className="text-foreground-secondary">{t("noWinners")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {winners.map((w) => (
        <div
          key={w.id}
          className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background-secondary p-4 sm:items-center sm:gap-4 sm:p-5"
        >
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-background-tertiary sm:h-16 sm:w-16">
            {w.imageUrl && (
              <AdminImage
                src={w.imageUrl}
                alt={w.participantName}
                className="h-full w-full object-cover"
              />
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="truncate text-base font-semibold text-foreground sm:text-lg">
              {w.participantName}
            </h3>
            <p className="text-xs text-foreground-secondary">
              Date:{" "}
              {new Intl.DateTimeFormat(undefined, {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              }).format(new Date(w.completedAt))}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <button
              onClick={() => onEdit(w)}
              className="rounded-lg border border-gold-500/40 bg-gold-500/10 px-3 py-2 text-sm font-semibold text-gold-400 transition-colors hover:border-gold-500/70 hover:bg-gold-500/20 hover:text-gold-300"
            >
              {tc("edit")}
            </button>
            <button
              onClick={() => onDelete(w.id)}
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-400 transition-colors hover:border-red-500/60 hover:bg-red-500/20 hover:text-red-300"
            >
              {tc("delete")}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

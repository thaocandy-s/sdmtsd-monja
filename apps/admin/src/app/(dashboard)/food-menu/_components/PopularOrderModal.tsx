"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

interface Item {
  id: string;
  name: string;
  imageUrl: string | null;
}

export function PopularOrderModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["popular-food-order"],
    queryFn: () => api.get<{ data: Item[] }>("/api/menu/popular-order"),
    enabled: isOpen,
  });
  const items = query.data?.data || [];
  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    queryClient.setQueryData(["popular-food-order"], { data: next });
    await api.post("/api/menu/popular-order", { orderedIds: next.map((item) => item.id) });
    queryClient.invalidateQueries({ queryKey: ["foods"] });
  };
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[85vh] w-full max-w-lg overflow-auto rounded-xl border border-border bg-background p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">トップページ人気メニューの並び順</h2>
            <p className="mt-1 text-sm text-foreground-secondary">
              トップページのスライダーにこの順番で表示されます。
            </p>
          </div>
          <button onClick={onClose} className="text-2xl">
            ×
          </button>
        </div>
        <div className="space-y-2">
          {items.map((item, index) => (
            <div
              key={item.id}
              className="flex items-center gap-3 rounded-lg border border-border bg-background-secondary p-3"
            >
              <span className="w-7 text-gold-400">{index + 1}</span>
              {item.imageUrl && (
                <img src={item.imageUrl} alt="" className="h-10 w-10 rounded object-cover" />
              )}
              <span className="flex-1">{item.name}</span>
              <button
                onClick={() => move(index, -1)}
                disabled={index === 0}
                className="disabled:opacity-30"
              >
                ↑
              </button>
              <button
                onClick={() => move(index, 1)}
                disabled={index === items.length - 1}
                className="disabled:opacity-30"
              >
                ↓
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

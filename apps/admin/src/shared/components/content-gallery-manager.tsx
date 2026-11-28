"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { uploadImage } from "@/shared/components/image-upload";

interface GalleryRecord {
  id: string;
  title?: string;
  caption?: string;
  description?: string;
  customerName?: string | null;
  imageUrl: string;
  isPublished: boolean;
  startDate?: string | null;
  endDate?: string | null;
  photographedAt?: string | null;
}

interface Props {
  endpoint: "/api/my-craft-monja" | "/api/posters";
  title: string;
  subtitle: string;
  kind: "monja" | "poster";
}

const emptyForm = {
  title: "",
  description: "",
  customerName: "",
  imageUrl: "",
  startDate: "",
  endDate: "",
  photographedAt: "",
  isPublished: false,
};

export function ContentGalleryManager({ endpoint, title, subtitle, kind }: Props) {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const query = useQuery({
    queryKey: [endpoint],
    queryFn: () => api.get<{ data: GalleryRecord[] }>(endpoint),
  });
  const items = query.data?.data || [];

  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    queryClient.setQueryData([endpoint], { data: next });
    await api.post("/api/content-order", {
      type: kind,
      orderedIds: next.map((item) => item.id),
    });
    queryClient.invalidateQueries({ queryKey: [endpoint] });
  };

  const reset = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFile(null);
  };

  const edit = (item: GalleryRecord) => {
    setEditingId(item.id);
    setForm({
      title: item.title || "",
      description: item.description || item.caption || "",
      customerName: item.customerName || "",
      imageUrl: item.imageUrl,
      startDate: item.startDate?.slice(0, 10) || "",
      endDate: item.endDate?.slice(0, 10) || "",
      photographedAt: item.photographedAt?.slice(0, 10) || "",
      isPublished: item.isPublished,
    });
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const imageUrl = file
        ? await uploadImage(file, kind === "monja" ? "my-craft-monja" : "posters")
        : form.imageUrl;
      const payload =
        kind === "monja"
          ? {
              imageUrl,
              caption: form.description,
              customerName: form.customerName || null,
              photographedAt: form.photographedAt || null,
              isPublished: form.isPublished,
            }
          : {
              imageUrl,
              title: form.title,
              description: form.description,
              startDate: form.startDate || null,
              endDate: form.endDate || null,
              isPublished: form.isPublished,
            };
      if (editingId) await api.put(`${endpoint}/${editingId}`, payload);
      else await api.post(endpoint, payload);
      reset();
      queryClient.invalidateQueries({ queryKey: [endpoint] });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-foreground">{title}</h2>
        <p className="mt-1 text-foreground-secondary">{subtitle}</p>
      </header>
      <form
        onSubmit={submit}
        className="mb-8 grid gap-4 rounded-xl border border-border bg-background-secondary p-5 md:grid-cols-2"
      >
        {kind === "poster" && (
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="タイトル"
            className="rounded-lg border border-border bg-background px-3 py-2"
          />
        )}
        {kind === "monja" && (
          <input
            value={form.customerName}
            onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            placeholder="お客様名（任意）"
            className="rounded-lg border border-border bg-background px-3 py-2"
          />
        )}
        <input
          required={!form.imageUrl}
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="rounded-lg border border-border bg-background px-3 py-2"
        />
        <textarea
          required
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder={kind === "monja" ? "写真の説明" : "ポスターの説明"}
          className="min-h-24 rounded-lg border border-border bg-background px-3 py-2 md:col-span-2"
        />
        {kind === "monja" ? (
          <input
            type="date"
            value={form.photographedAt}
            onChange={(e) => setForm({ ...form, photographedAt: e.target.value })}
            className="rounded-lg border border-border bg-background px-3 py-2"
          />
        ) : (
          <>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="rounded-lg border border-border bg-background px-3 py-2"
            />
            <input
              type="date"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              className="rounded-lg border border-border bg-background px-3 py-2"
            />
          </>
        )}
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.isPublished}
            onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
          />
          公開する
        </label>
        <div className="flex gap-2">
          <button
            disabled={saving}
            className="rounded-lg bg-gold-500 px-4 py-2 font-medium text-background"
          >
            {editingId ? "保存" : "追加"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={reset}
              className="rounded-lg border border-border px-4 py-2"
            >
              キャンセル
            </button>
          )}
        </div>
      </form>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <article
            key={item.id}
            className="overflow-hidden rounded-xl border border-border bg-background-secondary"
          >
            <img
              src={item.imageUrl}
              alt={item.title || item.caption || ""}
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="p-4">
              <h3 className="font-bold">
                {item.title || item.customerName || "マイクラフトもんじゃ"}
              </h3>
              <p className="mt-2 line-clamp-3 text-sm text-foreground-secondary">
                {item.description || item.caption}
              </p>
              <p className="mt-2 text-xs text-gold-400">{item.isPublished ? "公開中" : "下書き"}</p>
              <div className="mt-4 flex flex-wrap gap-4">
                <button
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  className="text-sm disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  onClick={() => move(index, 1)}
                  disabled={index === items.length - 1}
                  className="text-sm disabled:opacity-30"
                >
                  ↓
                </button>
                <button onClick={() => edit(item)} className="text-sm text-gold-400">
                  編集
                </button>
                <button
                  onClick={async () => {
                    if (window.confirm("削除してもよろしいですか？")) {
                      await api.delete(`${endpoint}/${item.id}`);
                      queryClient.invalidateQueries({ queryKey: [endpoint] });
                    }
                  }}
                  className="text-sm text-red-400"
                >
                  削除
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

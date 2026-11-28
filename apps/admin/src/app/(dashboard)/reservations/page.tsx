"use client";

import { useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { showSuccessToast, showApiErrorToast, toastMessages } from "@/lib/toast";
import { ConfirmModal } from "@/shared/components/confirm-modal";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@resto-hub/ui";

interface Reservation {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  date: string;
  time: string;
  guests: number;
  course: string | null;
  notes: string | null;
  status: string;
  createdAt: string;
}

export default function ReservationsPage() {
  const queryClient = useQueryClient();
  const [filterStatus, setFilterStatus] = useState("");

  const reservationsQuery = useQuery({
    queryKey: ["reservations", { status: filterStatus }],
    queryFn: () => {
      const params = new URLSearchParams({ limit: "100" });
      if (filterStatus) params.set("status", filterStatus);
      return api.get<{ data: Reservation[] }>(`/api/reservations?${params}`);
    },
    placeholderData: keepPreviousData,
  });

  const reservations = reservationsQuery.data?.data ?? [];
  const loading =
    reservationsQuery.isPending ||
    (reservationsQuery.isFetching && reservationsQuery.isPlaceholderData);

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/api/reservations/${id}`, { status });
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      showSuccessToast(toastMessages.statusChanged);
    } catch (error) {
      console.error("Update status error:", error);
      showApiErrorToast(error, toastMessages.statusChangeFailed);
    }
  };

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const handleDelete = (id: string) => {
    setDeleteConfirmId(id);
  };

  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!deleteConfirmId) return;
    setDeleteError("");
    setIsDeleting(true);
    try {
      await api.delete(`/api/reservations/${deleteConfirmId}`);
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      setDeleteConfirmId(null);
      showSuccessToast(toastMessages.deleted);
    } catch (error) {
      console.error("Delete error:", error);
      setDeleteError(error instanceof Error ? error.message : "Delete failed");
      showApiErrorToast(error, toastMessages.deleteFailed);
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-500/20 text-yellow-400";
      case "CONFIRMED":
        return "bg-green-500/20 text-green-400";
      case "CANCELLED":
        return "bg-red-500/20 text-red-400";
      case "COMPLETED":
        return "bg-blue-500/20 text-blue-400";
      default:
        return "bg-gray-500/20 text-gray-400";
    }
  };

  return (
    <>
      <header className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Reservations</h2>
          <p className="text-foreground-secondary mt-1">Manage customer reservations</p>
        </div>
        <Select
          value={filterStatus || "all"}
          onValueChange={(v) => setFilterStatus(v === "all" ? "" : v)}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="CONFIRMED">Confirmed</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
          </SelectContent>
        </Select>
      </header>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-background-secondary border border-border rounded-lg p-4 animate-pulse"
            >
              <div className="h-4 bg-background-tertiary rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : reservations.length === 0 ? (
        <div className="bg-background-secondary border border-border rounded-lg p-12 text-center">
          <p className="text-foreground-secondary">No reservations found</p>
        </div>
      ) : (
        <div className="bg-background-secondary border border-border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="border-b border-border">
              <tr className="text-left">
                <th className="px-4 py-3 text-sm font-medium text-foreground-secondary">Name</th>
                <th className="px-4 py-3 text-sm font-medium text-foreground-secondary">
                  Date & Time
                </th>
                <th className="px-4 py-3 text-sm font-medium text-foreground-secondary">Guests</th>
                <th className="px-4 py-3 text-sm font-medium text-foreground-secondary">Status</th>
                <th className="px-4 py-3 text-sm font-medium text-foreground-secondary">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {reservations.map((r) => (
                <tr key={r.id} className="hover:bg-background-tertiary/50">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-foreground">{r.name}</p>
                      <p className="text-xs text-foreground-secondary">{r.email}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-foreground-secondary">
                    {new Date(r.date).toLocaleDateString()} {r.time}
                  </td>
                  <td className="px-4 py-3 text-foreground">{r.guests}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded ${getStatusColor(r.status)}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Select value={r.status} onValueChange={(v) => updateStatus(r.id, v)}>
                        <SelectTrigger className="h-8 w-32 px-2 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PENDING">Pending</SelectItem>
                          <SelectItem value="CONFIRMED">Confirm</SelectItem>
                          <SelectItem value="CANCELLED">Cancel</SelectItem>
                          <SelectItem value="COMPLETED">Complete</SelectItem>
                        </SelectContent>
                      </Select>
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="text-red-400 hover:text-red-300 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmModal
        isOpen={deleteConfirmId !== null}
        title="Delete Reservation"
        message="Are you sure you want to delete this reservation?"
        error={deleteError}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeleteConfirmId(null);
          setDeleteError("");
        }}
      />
    </>
  );
}

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { showSuccessToast, showApiErrorToast, toastMessages } from "@/lib/toast";
import { ConfirmModal } from "@/shared/components/confirm-modal";
import { MessageTable } from "./_components/MessageTable";
import { MessageDetailModal } from "./_components/MessageDetailModal";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@resto-hub/ui";

interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  isRead: boolean;
  status: string;
  createdAt: string;
}

export default function ContactPage() {
  const t = useTranslations("contact");
  const queryClient = useQueryClient();
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [filterStatus, setFilterStatus] = useState("");

  const contactsQuery = useQuery({
    queryKey: ["contacts", { status: filterStatus }],
    queryFn: () => {
      const params = new URLSearchParams({ limit: "100" });
      if (filterStatus) params.set("status", filterStatus);
      return api.get<{ data: Contact[] }>(`/api/contact?${params}`);
    },
    placeholderData: keepPreviousData,
  });

  const contacts = contactsQuery.data?.data ?? [];
  const loading =
    contactsQuery.isPending || (contactsQuery.isFetching && contactsQuery.isPlaceholderData);

  // Contact mutations also refresh the dashboard widgets that show unread counts
  const invalidateContacts = () => {
    queryClient.invalidateQueries({ queryKey: ["contacts"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
  };

  const viewContact = async (contact: Contact) => {
    setSelectedContact(contact);
    if (!contact.isRead) {
      try {
        await api.put(`/api/contact/${contact.id}`, { status: contact.status, isRead: true });
        invalidateContacts();
      } catch (error) {
        console.error("Mark read error:", error);
      }
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/api/contact/${id}`, { status });
      invalidateContacts();
      setSelectedContact(null);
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
      await api.delete(`/api/contact/${deleteConfirmId}`);
      invalidateContacts();
      setSelectedContact(null);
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
      case "NEW":
        return "bg-blue-500/20 text-blue-400";
      case "IN_PROGRESS":
        return "bg-yellow-500/20 text-yellow-400";
      case "RESOLVED":
        return "bg-green-500/20 text-green-400";
      case "CLOSED":
        return "bg-gray-500/20 text-gray-400";
      default:
        return "bg-gray-500/20 text-gray-400";
    }
  };

  return (
    <>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-foreground">{t("title")}</h2>
          <p className="text-foreground-secondary mt-1">{t("subtitle")}</p>
        </div>
        <Select
          value={filterStatus || "all"}
          onValueChange={(v) => setFilterStatus(v === "all" ? "" : v)}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("allStatus")}</SelectItem>
            <SelectItem value="NEW">{t("new")}</SelectItem>
            <SelectItem value="IN_PROGRESS">{t("inProgress")}</SelectItem>
            <SelectItem value="RESOLVED">{t("resolved")}</SelectItem>
            <SelectItem value="CLOSED">{t("closed")}</SelectItem>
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
      ) : contacts.length === 0 ? (
        <div className="bg-background-secondary border border-border rounded-lg p-12 text-center">
          <p className="text-foreground-secondary">{t("noMessages")}</p>
        </div>
      ) : (
        <MessageTable contacts={contacts} onView={viewContact} getStatusColor={getStatusColor} />
      )}

      {selectedContact && (
        <MessageDetailModal
          contact={selectedContact}
          onClose={() => setSelectedContact(null)}
          onUpdateStatus={updateStatus}
          onDelete={handleDelete}
        />
      )}

      <ConfirmModal
        isOpen={deleteConfirmId !== null}
        title={t("delete")}
        message={t("deleteConfirm")}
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

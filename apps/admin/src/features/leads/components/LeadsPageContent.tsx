"use client";

import { useState } from "react";
import { toast } from "sonner";

import {
  useGetLeadsQuery,
  useUpdateLeadStatusMutation,
  useSendLeadReplyMutation,
  useGetWhatsAppHistoryQuery,
  useSendWhatsAppMessageMutation,
} from "../api/leadsApi";

import type {
  Lead,
  LeadStatus,
  WhatsAppMessageItem,
} from "../types/lead.types";

type StatusFilter = LeadStatus | "all";

const statusLabels: Record<LeadStatus, string> = {
  new: "New",
  in_progress: "In Progress",
  replied: "Replied",
  closed: "Closed",
};

const whatsappStatusLabels: Record<string, string> = {
  pending: "Pending",
  sent: "Sent",
  delivered: "Delivered",
  read: "Read",
  failed: "Failed",
  received: "Received",
};

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = error.data;

    if (
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
    ) {
      return data.message;
    }
  }

  return "Something went wrong. Please try again.";
}

function formatDate(value?: string | null): string {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unknown date";

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getWhatsAppUrl(phoneNumber: string): string | null {
  const digits = phoneNumber.replace(/\D/g, "");

  if (digits.length < 8 || digits.length > 15 || digits.startsWith("0")) {
    return null;
  }

  return `https://wa.me/${digits}`;
}

function getStatusClass(status: string): string {
  switch (status) {
    case "delivered":
    case "read":
    case "received":
      return "bg-emerald-100 text-emerald-800";
    case "sent":
      return "bg-blue-100 text-blue-800";
    case "failed":
      return "bg-red-100 text-red-800";
    default:
      return "bg-amber-100 text-amber-800";
  }
}

function WhatsAppMessageCard({
  item,
}: {
  item: WhatsAppMessageItem;
}) {
  const isOutbound = item.direction === "outbound";

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            {isOutbound ? "Sent by Orvanta" : "Customer message"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {formatDate(item.createdAt)}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            getStatusClass(item.status)
          }`}
        >
          {whatsappStatusLabels[item.status] ?? item.status}
        </span>
      </div>

      <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
        {item.message}
      </p>

      {item.providerMessageId && (
        <p className="mt-3 break-all border-t border-slate-100 pt-3 text-xs text-slate-500">
          Meta message ID: {item.providerMessageId}
        </p>
      )}

      {item.deliveredAt && (
        <p className="mt-2 text-xs text-slate-500">
          Delivered: {formatDate(item.deliveredAt)}
        </p>
      )}

      {item.readAt && (
        <p className="mt-2 text-xs text-slate-500">
          Read: {formatDate(item.readAt)}
        </p>
      )}

      {item.status === "failed" && (
        <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {item.errorMessage || "The provider reported a sending failure."}
        </p>
      )}
    </article>
  );
}

export default function LeadsPageContent() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  const [replySubject, setReplySubject] = useState("");
  const [replyMessage, setReplyMessage] = useState("");
  const [showReplyForm, setShowReplyForm] = useState(false);

  const [whatsappMessage, setWhatsappMessage] = useState("");
  const [showWhatsAppForm, setShowWhatsAppForm] = useState(false);

  const { data, isLoading, isFetching, error, refetch } = useGetLeadsQuery({
    page,
    status,
  });

  const [updateLeadStatus, updateState] = useUpdateLeadStatusMutation();
  const [sendLeadReply, replyState] = useSendLeadReplyMutation();
  const [sendWhatsAppMessage, whatsappSendState] =
    useSendWhatsAppMessageMutation();

  const {
    data: whatsappHistoryData,
    isLoading: whatsappHistoryLoading,
    isFetching: whatsappHistoryFetching,
    error: whatsappHistoryError,
    refetch: refetchWhatsAppHistory,
  } = useGetWhatsAppHistoryQuery(selectedLead?._id ?? "", {
    skip: !selectedLead,
  });

  const leads = data?.inquiries ?? [];
  const pagination = data?.pagination;
  const replyHistory = selectedLead?.replyHistory ?? [];
  const whatsappHistory = whatsappHistoryData?.messages ?? [];

  function resetReplyForm() {
    setReplySubject("");
    setReplyMessage("");
    setShowReplyForm(false);
  }

  function resetWhatsAppForm() {
    setWhatsappMessage("");
    setShowWhatsAppForm(false);
  }

  async function handleSendReply() {
    if (!selectedLead) return;

    if (!replySubject.trim() || !replyMessage.trim()) {
      toast.error("Subject and message are required.");
      return;
    }

    try {
      const response = await sendLeadReply({
        id: selectedLead._id,
        subject: replySubject.trim(),
        message: replyMessage.trim(),
      }).unwrap();

      setSelectedLead(response.inquiry);
      resetReplyForm();
      toast.success("Reply email sent successfully.");
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
    }
  }

  async function handleSendWhatsAppMessage() {
    if (!selectedLead) return;

    if (!selectedLead.phoneNumber || !getWhatsAppUrl(selectedLead.phoneNumber)) {
      toast.error("A valid international phone number is required.");
      return;
    }

    const message = whatsappMessage.trim();

    if (!message || message.length > 4096) {
      toast.error("Message must contain 1 to 4096 characters.");
      return;
    }

    try {
      await sendWhatsAppMessage({
        id: selectedLead._id,
        message,
      }).unwrap();

      setWhatsappMessage("");
      setShowWhatsAppForm(false);

      await refetchWhatsAppHistory();

      toast.success("WhatsApp message accepted by the provider.");
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
      await refetchWhatsAppHistory();
    }
  }

  async function handleStatusChange(lead: Lead, nextStatus: LeadStatus) {
    if (lead.status === nextStatus) return;

    try {
      const response = await updateLeadStatus({
        id: lead._id,
        status: nextStatus,
      }).unwrap();

      setSelectedLead((current) =>
        current?._id === lead._id ? response.inquiry : current,
      );

      toast.success("Inquiry status updated.");
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
    }
  }

  function handleFilterChange(nextStatus: StatusFilter) {
    setStatus(nextStatus);
    setPage(1);
    setSelectedLead(null);
    resetReplyForm();
    resetWhatsAppForm();
  }

  function handleSelectLead(lead: Lead) {
    if (selectedLead?._id === lead._id) {
      setSelectedLead(null);
      resetReplyForm();
      resetWhatsAppForm();
      return;
    }

    setSelectedLead(lead);
    resetReplyForm();
    resetWhatsAppForm();
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">
          Leads &amp; Inquiries
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Review potential client inquiries and manage follow-up status.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(
          [
            ["all", "All inquiries"],
            ["new", "New"],
            ["in_progress", "In progress"],
            ["replied", "Replied"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => handleFilterChange(value)}
            className={`rounded-2xl border bg-white p-4 text-left transition ${
              status === value
                ? "border-slate-900 ring-1 ring-slate-900"
                : "border-slate-200 hover:border-slate-400"
            }`}
          >
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {value === "all"
                ? (data?.pagination.total ?? "—")
                : status === value
                  ? (data?.pagination.total ?? "—")
                  : "View filter"}
            </p>
          </button>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Inquiry inbox
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {pagination
                ? `${pagination.total} matching inquiries`
                : "Review submitted messages"}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={status}
              onChange={(event) =>
                handleFilterChange(event.target.value as StatusFilter)
              }
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
              aria-label="Filter inquiries by status"
            >
              <option value="all">All statuses</option>
              <option value="new">New</option>
              <option value="in_progress">In Progress</option>
              <option value="replied">Replied</option>
              <option value="closed">Closed</option>
            </select>

            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {isFetching ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading inquiries...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <p className="text-sm text-red-700">{getErrorMessage(error)}</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-3 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700"
            >
              Try again
            </button>
          </div>
        ) : leads.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
            <h3 className="font-medium text-slate-900">No inquiries found</h3>
            <p className="mt-2 text-sm text-slate-500">
              New customer messages will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Contact</th>
                    <th className="px-5 py-4">Service</th>
                    <th className="px-5 py-4">Received</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Details</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {leads.map((lead) => {
                    const whatsappUrl = lead.phoneNumber
                      ? getWhatsAppUrl(lead.phoneNumber)
                      : null;

                    return (
                      <tr key={lead._id} className="align-top">
                        <td className="px-5 py-4">
                          <p className="font-medium text-slate-900">
                            {lead.name}
                          </p>

                          <a
                            href={`mailto:${lead.email}`}
                            className="mt-1 block break-all text-slate-500 hover:text-slate-900"
                          >
                            {lead.email}
                          </a>

                          {lead.phoneNumber && (
                            <div className="mt-2">
                              <p className="text-xs text-slate-500">
                                WhatsApp number
                              </p>
                              {whatsappUrl ? (
                                <a
                                  href={whatsappUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mt-1 inline-block break-all font-medium text-emerald-700 hover:text-emerald-900"
                                >
                                  {lead.phoneNumber} · Open chat
                                </a>
                              ) : (
                                <p className="mt-1 break-all text-xs text-amber-700">
                                  {lead.phoneNumber} — check country code
                                </p>
                              )}
                            </div>
                          )}

                          {lead.company && (
                            <p className="mt-2 text-xs text-slate-500">
                              {lead.company}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {lead.service || "Not specified"}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          {formatDate(lead.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <select
                            value={lead.status}
                            disabled={updateState.isLoading}
                            onChange={(event) =>
                              void handleStatusChange(
                                lead,
                                event.target.value as LeadStatus,
                              )
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs text-slate-700 disabled:opacity-50"
                            aria-label={`Status for ${lead.name}`}
                          >
                            {Object.entries(statusLabels).map(
                              ([value, label]) => (
                                <option key={value} value={value}>
                                  {label}
                                </option>
                              ),
                            )}
                          </select>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => handleSelectLead(lead)}
                            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            {selectedLead?._id === lead._id
                              ? "Hide details"
                              : "View message"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {selectedLead && (
              <div className="border-t border-slate-200 bg-slate-50 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      {selectedLead.subject || "Contact inquiry"}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      From {selectedLead.name} · {formatDate(selectedLead.createdAt)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLead(null);
                      resetReplyForm();
                      resetWhatsAppForm();
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700"
                  >
                    Close details
                  </button>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium uppercase text-slate-500">
                      Email
                    </p>
                    <a
                      href={`mailto:${selectedLead.email}`}
                      className="mt-1 block break-all text-sm text-slate-900 underline"
                    >
                      {selectedLead.email}
                    </a>
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase text-slate-500">
                      WhatsApp number
                    </p>
                    {selectedLead.phoneNumber ? (
                      <p className="mt-1 break-all text-sm text-slate-900">
                        {selectedLead.phoneNumber}
                      </p>
                    ) : (
                      <p className="mt-1 text-sm text-slate-500">
                        Not provided
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase text-slate-500">
                      Service
                    </p>
                    <p className="mt-1 text-sm text-slate-900">
                      {selectedLead.service || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase text-slate-500">
                      Company
                    </p>
                    <p className="mt-1 text-sm text-slate-900">
                      {selectedLead.company || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase text-slate-500">
                      Status
                    </p>
                    <p className="mt-1 text-sm text-slate-900">
                      {statusLabels[selectedLead.status]}
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
                  <h4 className="text-sm font-semibold text-slate-900">
                    Original inquiry
                  </h4>
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
                    {selectedLead.message}
                  </p>
                </div>

                {/* WhatsApp conversation */}
                <section className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="text-base font-semibold text-slate-900">
                        WhatsApp conversation
                      </h4>
                      <p className="mt-1 text-sm text-slate-600">
                        Messages sent through the WhatsApp Business Cloud API.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => void refetchWhatsAppHistory()}
                      disabled={
                        whatsappHistoryFetching || !selectedLead.phoneNumber
                      }
                      className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-sm text-emerald-800 disabled:opacity-50"
                    >
                      {whatsappHistoryFetching ? "Refreshing..." : "Refresh history"}
                    </button>
                  </div>

                  {!selectedLead.phoneNumber ? (
                    <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                      This inquiry has no phone number. A phone number with country code is required before sending.
                    </p>
                  ) : !getWhatsAppUrl(selectedLead.phoneNumber) ? (
                    <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                      The stored number does not appear to be in international format. Check the country code before sending.
                    </p>
                  ) : null}

                  {whatsappHistoryLoading ? (
                    <p className="mt-4 text-sm text-slate-600">
                      Loading WhatsApp history...
                    </p>
                  ) : whatsappHistoryError ? (
                    <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
                      <p className="text-sm text-red-700">
                        {getErrorMessage(whatsappHistoryError)}
                      </p>
                      <p className="mt-1 text-xs text-red-600">
                        Check that the API is running and the admin session is valid.
                      </p>
                    </div>
                  ) : whatsappHistory.length === 0 ? (
                    <p className="mt-4 rounded-xl border border-dashed border-emerald-300 bg-white p-4 text-sm text-slate-600">
                      No WhatsApp messages are recorded for this inquiry yet.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {whatsappHistory.map((item) => (
                        <WhatsAppMessageCard key={item._id} item={item} />
                      ))}
                    </div>
                  )}

                  <div className="mt-5 border-t border-emerald-200 pt-5">
                    <button
                      type="button"
                      onClick={() => setShowWhatsAppForm((current) => !current)}
                      disabled={
                        !selectedLead.phoneNumber ||
                        !getWhatsAppUrl(selectedLead.phoneNumber)
                      }
                      className="inline-flex items-center justify-center rounded-xl bg-emerald-700 px-5 py-3 text-sm font-medium text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {showWhatsAppForm
                        ? "Cancel WhatsApp message"
                        : "Compose WhatsApp message"}
                    </button>

                    {showWhatsAppForm && (
                      <div className="mt-4 rounded-xl border border-emerald-200 bg-white p-5">
                        <h5 className="font-semibold text-slate-900">
                          Message {selectedLead.name}
                        </h5>
                        <p className="mt-1 break-all text-sm text-slate-500">
                          To: {selectedLead.phoneNumber}
                        </p>

                        <label className="mt-4 block text-sm font-medium text-slate-700">
                          Message
                          <textarea
                            rows={5}
                            maxLength={4096}
                            value={whatsappMessage}
                            onChange={(event) =>
                              setWhatsappMessage(event.target.value)
                            }
                            placeholder="Write your WhatsApp message..."
                            className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-emerald-600"
                            required
                          />
                        </label>

                        <div className="mt-2 flex items-center justify-between gap-3">
                          <p className="text-xs text-slate-500">
                            Follow WhatsApp&apos;s messaging and template policies.
                          </p>
                          <span className="shrink-0 text-xs text-slate-500">
                            {whatsappMessage.length}/4096
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleSendWhatsAppMessage()}
                          disabled={
                            whatsappSendState.isLoading ||
                            !whatsappMessage.trim() ||
                            whatsappMessage.trim().length > 4096
                          }
                          className="mt-4 inline-flex items-center justify-center rounded-xl bg-emerald-700 px-5 py-3 text-sm font-medium text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {whatsappSendState.isLoading
                            ? "Sending..."
                            : "Send WhatsApp message"}
                        </button>
                      </div>
                    )}
                  </div>
                </section>

                {/* Email reply history */}
                <section className="mt-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-base font-semibold text-slate-900">
                      Email Reply History
                    </h4>
                    <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-medium text-slate-700">
                      {replyHistory.length}{" "}
                      {replyHistory.length === 1 ? "reply" : "replies"}
                    </span>
                  </div>

                  {replyHistory.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-5">
                      <p className="text-sm text-slate-500">
                        No email replies have been recorded for this inquiry yet.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {[...replyHistory].reverse().map((reply, index) => (
                        <article
                          key={
                            reply._id ??
                            `${reply.providerEmailId ?? "reply"}-${reply.sentAt}-${index}`
                          }
                          className="rounded-xl border border-slate-200 bg-white p-5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <h5 className="break-words font-semibold text-slate-900">
                                {reply.subject}
                              </h5>
                              <p className="mt-1 break-all text-xs text-slate-500">
                                To: {selectedLead.email}
                              </p>
                            </div>
                            <span className="text-xs text-slate-500">
                              {formatDate(reply.sentAt)}
                            </span>
                          </div>

                          <div className="mt-4 border-t border-slate-100 pt-4">
                            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
                              {reply.message}
                            </p>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>

                {/* Compose email reply */}
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => setShowReplyForm((current) => !current)}
                    className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-700"
                  >
                    {showReplyForm ? "Cancel email reply" : "Compose email reply"}
                  </button>

                  {showReplyForm && (
                    <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5">
                      <h4 className="text-base font-semibold text-slate-900">
                        Reply to {selectedLead.name}
                      </h4>
                      <p className="mt-1 text-sm text-slate-500">
                        To: {selectedLead.email}
                      </p>

                      <label className="mt-4 block text-sm font-medium text-slate-700">
                        Subject
                        <input
                          type="text"
                          maxLength={200}
                          value={replySubject}
                          onChange={(event) =>
                            setReplySubject(event.target.value)
                          }
                          placeholder="Email subject"
                          className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-500"
                          required
                        />
                      </label>

                      <label className="mt-4 block text-sm font-medium text-slate-700">
                        Message
                        <textarea
                          rows={6}
                          maxLength={5000}
                          value={replyMessage}
                          onChange={(event) =>
                            setReplyMessage(event.target.value)
                          }
                          placeholder="Write your reply..."
                          className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-slate-500"
                          required
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => void handleSendReply()}
                        disabled={
                          replyState.isLoading ||
                          !replySubject.trim() ||
                          !replyMessage.trim()
                        }
                        className="mt-4 inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {replyState.isLoading ? "Sending..." : "Send Email Reply"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-slate-500">
              Page {pagination.page} of {pagination.totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || isFetching}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-50"
              >
                Previous
              </button>

              <button
                type="button"
                onClick={() =>
                  setPage((current) =>
                    Math.min(pagination.totalPages, current + 1),
                  )
                }
                disabled={page >= pagination.totalPages || isFetching}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

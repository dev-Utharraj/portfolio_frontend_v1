"use client";

import { useLayoutEffect, useState } from "react";
import { Button, buttonClass, IconButton } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState, ErrorState } from "@/components/ui/feedback";
import { Icon } from "@/components/ui/Icon";
import { useApi } from "@/hooks/useApi";
import { useDebounced } from "@/hooks/useDebounced";
import { adminRequest } from "@/lib/api/admin";
import { describeError } from "@/lib/api/http";
import { cx, formatDateTime, humanize } from "@/lib/format";
import type { ContactInquiry, Paginated } from "@/types/api";
import { ConfirmDialog } from "../ConfirmDialog";
import { PageHeader } from "../PageHeader";
import { PaginationBar } from "../PaginationBar";
import { TableSkeleton } from "../resources/ResourcePage";
import { useToast } from "../Toasts";

/** The API accepts any status text; the admin keeps to these. New messages arrive as "new". */
const STATUSES = ["new", "read", "replied", "archived"];

const SORTS = [
  { value: "", label: "Newest first" },
  { value: "created_at", label: "Oldest first" },
  { value: "name", label: "Name" },
  { value: "status", label: "Status" },
];

const setStatus = (id: number, status: string) =>
  adminRequest<ContactInquiry>(`/contact-inquiries/${id}/status`, { method: "PATCH", body: { status } });

export function MessagesPage() {
  const notify = useToast();
  const [search, setSearch] = useState("");
  const [status, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [open, setOpen] = useState<ContactInquiry | null>(null);
  const [deleting, setDeleting] = useState<ContactInquiry | null>(null);

  const query = { page, limit, search: useDebounced(search.trim()), status, sort_by: sortBy };
  const { data, error, loading, reload } = useApi(JSON.stringify(query), () =>
    adminRequest<Paginated<ContactInquiry>>("/contact-inquiries", { query }),
  );
  const filtered = Boolean(query.search || status);

  const lastPage = Math.max(1, data?.pagination.total_pages ?? 1);
  if (data && !loading && page > lastPage) setPage(lastPage);

  useLayoutEffect(
    () => () => {
      setOpen(null);
      setDeleting(null);
    },
    [],
  );

  async function changeStatus(message: ContactInquiry, next: string) {
    try {
      const updated = await setStatus(message.id, next);
      setOpen((current) => (current?.id === updated.id ? updated : current));
      reload();
    } catch (cause) {
      notify(describeError(cause), "error");
    }
  }

  function read(message: ContactInquiry) {
    setOpen(message);
    if (message.status === "new") void changeStatus(message, "read");
  }

  return (
    <>
      <PageHeader
        area="messages"
        title="Messages"
        description={data ? `${data.pagination.total_items} ${filtered ? "matching" : "in total"}` : " "}
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-52 flex-1 sm:max-w-xs">
          <Icon name="search" className="pointer-events-none absolute top-3 left-3 size-5 text-muted" />
          <input
            type="search"
            aria-label="Search messages"
            placeholder="Search"
            value={search}
            maxLength={100}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className="field pl-10!"
          />
        </div>
        <select
          aria-label="Status"
          value={status}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(1);
          }}
          className="field w-auto"
        >
          <option value="">Status: any</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {humanize(value)}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort by"
          value={sortBy}
          onChange={(event) => {
            setSortBy(event.target.value);
            setPage(1);
          }}
          className="field w-auto"
        >
          {SORTS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : !data ? (
          <TableSkeleton />
        ) : data.items.length === 0 ? (
          <EmptyState title={filtered ? "Nothing matches" : "No messages yet"}>
            {filtered ? "Try another search or status." : "Anything sent through the contact form appears here."}
          </EmptyState>
        ) : (
          <ul className={cx("divide-y divide-line", loading && "opacity-60")} aria-busy={loading}>
            {data.items.map((message) => (
              <li key={message.id} className="flex items-center pr-2 hover:bg-bg">
                <button
                  type="button"
                  onClick={() => read(message)}
                  className="grid min-w-0 flex-1 gap-x-4 gap-y-0.5 px-4 py-4 text-left md:grid-cols-[12rem_1fr_auto] md:items-baseline"
                >
                  <span className="flex items-center gap-2">
                    <span className={cx("truncate", message.status === "new" ? "font-bold" : "font-medium")}>
                      {message.name}
                    </span>
                    <StatusBadge status={message.status} />
                  </span>
                  <span className="truncate text-muted">
                    {message.subject && <span className="font-medium text-ink">{message.subject}: </span>}
                    {message.message}
                  </span>
                  <span className="text-sm text-muted">{formatDateTime(message.created_at)}</span>
                </button>
                <IconButton
                  icon="trash"
                  label={`Delete message from ${message.name}`}
                  className="hover:text-danger"
                  onClick={() => setDeleting(message)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
      {data && data.items.length > 0 && (
        <PaginationBar
          pagination={data.pagination}
          onPage={setPage}
          onLimit={(value) => {
            setLimit(value);
            setPage(1);
          }}
        />
      )}

      {open && (
        <Dialog
          layout="side"
          title={open.subject ?? `Message from ${open.name}`}
          onClose={() => setOpen(null)}
          footer={
            <>
              <Button variant="secondary" icon="trash" onClick={() => setDeleting(open)}>
                Delete
              </Button>
              <a
                href={`mailto:${encodeURIComponent(open.email)}?subject=${encodeURIComponent(`Re: ${open.subject ?? "your message"}`)}`}
                className={buttonClass()}
              >
                <Icon name="mail" />
                Reply by email
              </a>
            </>
          }
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="font-semibold">{open.name}</p>
              <p className="break-all text-muted">{open.email}</p>
              <p className="text-sm text-muted">{formatDateTime(open.created_at)}</p>
            </div>
            <label className="flex items-center gap-2">
              <span className="text-muted">Status</span>
              <select
                value={open.status}
                onChange={(event) => changeStatus(open, event.target.value)}
                className="field w-auto"
              >
                {[...new Set([...STATUSES, open.status])].map((value) => (
                  <option key={value} value={value}>
                    {humanize(value)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="text-lg leading-relaxed break-words whitespace-pre-wrap">{open.message}</p>
        </Dialog>
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete this message?"
          confirmLabel="Delete"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await adminRequest(`/contact-inquiries/${deleting.id}`, { method: "DELETE" });
            setDeleting(null);
            setOpen(null);
            notify("Message deleted");
            reload();
          }}
        >
          <p>
            The message from <strong>{deleting.name}</strong> will be removed permanently.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cx(
        "shrink-0 rounded-md px-1.5 py-0.5 text-xs font-semibold",
        status === "new" ? "bg-coral text-midnight" : status === "replied" ? "bg-jade text-midnight" : "bg-sunken",
      )}
    >
      {humanize(status)}
    </span>
  );
}

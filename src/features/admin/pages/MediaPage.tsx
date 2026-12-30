"use client";

import { useId, useLayoutEffect, useState, type FormEvent } from "react";
import { Button, IconButton } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState, ErrorState, Notice } from "@/components/ui/feedback";
import { FormField } from "@/components/ui/FormField";
import { useApi } from "@/hooks/useApi";
import { useDebounced } from "@/hooks/useDebounced";
import { adminRequest } from "@/lib/api/admin";
import { describeError } from "@/lib/api/http";
import { formatBytes, formatDateTime, resolveAssetUrl } from "@/lib/format";
import type { MediaAsset, Paginated } from "@/types/api";
import { ConfirmDialog } from "../ConfirmDialog";
import { MediaThumbnail } from "../media/MediaThumbnail";
import { UploadButton } from "../media/UploadButton";
import { PageHeader } from "../PageHeader";
import { PaginationBar } from "../PaginationBar";
import { TableSkeleton } from "../resources/ResourcePage";
import { useToast } from "../Toasts";

const SORTS = [
  { value: "", label: "Newest first" },
  { value: "created_at", label: "Oldest first" },
  { value: "original_filename", label: "File name" },
  { value: "file_size", label: "File size" },
];

export function MediaPage() {
  const notify = useToast();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<MediaAsset | null>(null);
  const [deleting, setDeleting] = useState<MediaAsset | null>(null);

  const query = { page, limit: 24, search: useDebounced(search.trim()), sort_by: sortBy };
  const { data, error, loading, reload } = useApi(JSON.stringify(query), () =>
    adminRequest<Paginated<MediaAsset>>("/media", { query }),
  );
  const lastPage = Math.max(1, data?.pagination.total_pages ?? 1);
  if (data && !loading && page > lastPage) setPage(lastPage);

  useLayoutEffect(
    () => () => {
      setEditing(null);
      setDeleting(null);
    },
    [],
  );

  async function copyUrl(asset: MediaAsset) {
    try {
      await navigator.clipboard.writeText(resolveAssetUrl(asset.file_url));
      notify("Link copied");
    } catch {
      notify("The browser blocked copying. Open the file and copy its address instead.", "error");
    }
  }

  return (
    <>
      <PageHeader
        area="media"
        title="Media"
        description="JPEG, PNG, GIF, WebP and PDF files, up to 10 MB by default"
        actions={<UploadButton onUploaded={reload} />}
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="search"
          aria-label="Search files"
          placeholder="Search files"
          value={search}
          maxLength={100}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          className="field min-w-52 flex-1 sm:max-w-xs"
        />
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

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data ? (
        <TableSkeleton />
      ) : data.items.length === 0 ? (
        <EmptyState title={query.search ? "No files match" : "No files yet"}>
          Uploaded files can be used for portraits, project covers, badges and your Resume.
        </EmptyState>
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4" aria-busy={loading}>
            {data.items.map((asset) => (
              <li key={asset.id} className="overflow-hidden rounded-2xl border border-line bg-surface">
                <a href={resolveAssetUrl(asset.file_url)} target="_blank" rel="noopener noreferrer" className="block">
                  <MediaThumbnail asset={asset} />
                  <span className="block truncate px-3 pt-2.5 font-medium">{asset.original_filename}</span>
                </a>
                <p className="px-3 text-sm text-muted">{formatBytes(asset.file_size)}</p>
                <div className="flex px-1 pb-1">
                  <IconButton icon="copy" label={`Copy link to ${asset.original_filename}`} onClick={() => copyUrl(asset)} />
                  <IconButton icon="edit" label={`Edit description of ${asset.original_filename}`} onClick={() => setEditing(asset)} />
                  <IconButton
                    icon="trash"
                    label={`Delete ${asset.original_filename}`}
                    className="ml-auto hover:text-danger"
                    onClick={() => setDeleting(asset)}
                  />
                </div>
              </li>
            ))}
          </ul>
          <PaginationBar pagination={data.pagination} onPage={setPage} />
        </>
      )}

      {editing && (
        <AltTextDialog
          asset={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            notify("Description saved");
            reload();
          }}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete this file?"
          confirmLabel="Delete"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await adminRequest(`/media/${deleting.id}`, { method: "DELETE" });
            setDeleting(null);
            notify("File deleted");
            reload();
          }}
        >
          <p>
            <strong>{deleting.original_filename}</strong> will be removed permanently. Files still used by
            portfolio content can’t be deleted.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}

function AltTextDialog({
  asset,
  onSaved,
  onClose,
}: {
  asset: MediaAsset;
  onSaved: () => void;
  onClose: () => void;
}) {
  const id = useId();
  const [altText, setAltText] = useState(asset.alt_text ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await adminRequest(`/media/${asset.id}`, {
        method: "PATCH",
        body: { alt_text: altText.trim() || null },
      });
      onSaved();
    } catch (cause) {
      setError(describeError(cause));
      setBusy(false);
    }
  }

  return (
    <Dialog
      title="File description"
      onClose={onClose}
      locked={busy}
      footer={
        <Button type="submit" form={`${id}-form`} busy={busy}>
          Save description
        </Button>
      }
    >
      <form id={`${id}-form`} onSubmit={save} className="space-y-4">
        <p className="break-all text-muted">
          {asset.original_filename}, added {formatDateTime(asset.created_at)}
        </p>
        <FormField id={id} label="Description" help="Read aloud to people who can’t see the image.">
          {(props) => (
            <input
              {...props}
              value={altText}
              maxLength={300}
              onChange={(event) => setAltText(event.target.value)}
              className="field"
            />
          )}
        </FormField>
        {error && <Notice tone="error">{error}</Notice>}
      </form>
    </Dialog>
  );
}

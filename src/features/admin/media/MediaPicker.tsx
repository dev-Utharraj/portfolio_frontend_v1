"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { useApi } from "@/hooks/useApi";
import { useDebounced } from "@/hooks/useDebounced";
import { adminRequest } from "@/lib/api/admin";
import type { MediaAsset, Paginated } from "@/types/api";
import { PaginationBar } from "../PaginationBar";
import { MediaThumbnail } from "./MediaThumbnail";
import { UploadButton } from "./UploadButton";
import { IMAGE_TYPES } from "./upload";

export function MediaPicker({
  accept,
  onSelect,
  onClose,
}: {
  accept: "image" | "document";
  onSelect: (asset: MediaAsset) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = { page, limit: 12, search: useDebounced(search.trim()) };
  const { data, error, loading, reload } = useApi(JSON.stringify(query), () =>
    adminRequest<Paginated<MediaAsset>>("/media", { query }),
  );
  // The API cannot filter by type, so files that don't fit are shown but can't be picked.
  const fits = (asset: MediaAsset) => accept === "document" || asset.mime_type.startsWith("image/");

  return (
    <Dialog
      title="Choose a file"
      onClose={onClose}
      footer={
        <UploadButton
          accept={accept === "image" ? IMAGE_TYPES : undefined}
          onUploaded={onSelect}
        />
      }
    >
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
        className="field mb-5"
      />
      {error && <ErrorState message={error} onRetry={reload} />}
      {!data && loading && <Skeleton className="h-64" />}
      {data?.items.length === 0 && (
        <EmptyState title={query.search ? "No files match" : "No files yet"}>
          Upload one with the button below.
        </EmptyState>
      )}
      {data && data.items.length > 0 && (
        <>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {data.items.map((asset) => (
              <li key={asset.id}>
                <button
                  type="button"
                  disabled={!fits(asset)}
                  onClick={() => onSelect(asset)}
                  className="w-full overflow-hidden rounded-xl border border-line text-left hover:border-control hover:bg-sunken disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <MediaThumbnail asset={asset} />
                  <span className="block truncate px-3 py-2 text-sm">{asset.original_filename}</span>
                </button>
              </li>
            ))}
          </ul>
          <PaginationBar pagination={data.pagination} onPage={setPage} />
        </>
      )}
    </Dialog>
  );
}

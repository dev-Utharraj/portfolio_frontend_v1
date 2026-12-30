"use client";

import { useLayoutEffect, useState } from "react";
import { Button, IconButton } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { Icon } from "@/components/ui/Icon";
import { useApi } from "@/hooks/useApi";
import { useDebounced } from "@/hooks/useDebounced";
import { adminRequest } from "@/lib/api/admin";
import { describeError, type Query } from "@/lib/api/http";
import { cx } from "@/lib/format";
import type { Paginated } from "@/types/api";
import { ConfirmDialog } from "../ConfirmDialog";
import { PageHeader } from "../PageHeader";
import { PaginationBar } from "../PaginationBar";
import { refreshPublicSite } from "../publish";
import { useToast } from "../Toasts";
import { useReferenceOptions } from "../useReferenceOptions";
import { CellValue, recordTitle, RecordThumbnail } from "./cells";
import { findResource, sortOptions, type AdminRecord, type Resource } from "./index";
import { RecordDetails } from "./RecordDetails";
import { RecordFormDialog } from "./RecordFormDialog";

type OpenDialog =
  | { kind: "create" }
  | { kind: "view" | "edit" | "delete"; record: AdminRecord }
  | null;

/** Takes a path because resource definitions hold functions, which can't cross from the server. */
export function ResourcePage({ path }: { path: string }) {
  const resource = findResource(path);
  return resource ? <ResourceManager resource={resource} /> : null;
}

function ResourceManager({ resource }: { resource: Resource }) {
  const notify = useToast();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [sortBy, setSortBy] = useState("");
  const [descending, setDescending] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [dialog, setDialog] = useState<OpenDialog>(null);

  const query: Query = {
    page,
    limit,
    search: useDebounced(search.trim()),
    sort_by: sortBy,
    sort_order: sortBy && descending ? "desc" : undefined,
    ...filters,
  };
  const { data, error, loading, reload } = useApi(JSON.stringify(query), () =>
    adminRequest<Paginated<AdminRecord>>(`/${resource.path}`, { query }),
  );
  const filtered = Boolean(query.search) || Object.values(filters).some(Boolean);

  // Deleting the last record of a page leaves that page empty.
  const lastPage = Math.max(1, data?.pagination.total_pages ?? 1);
  if (data && !loading && page > lastPage) setPage(lastPage);

  // Next.js keeps visited pages mounted but hidden; a dialog should not still be open on return.
  useLayoutEffect(() => () => setDialog(null), []);

  function sortByColumn(value: string) {
    setDescending(sortBy === value && !descending);
    setSortBy(value);
    setPage(1);
  }

  function finish(message: string) {
    setDialog(null);
    notify(message);
    reload();
    refreshPublicSite();
  }

  const addButton = (
    <Button icon="plus" onClick={() => setDialog({ kind: "create" })}>
      Add {resource.singular}
    </Button>
  );

  return (
    <>
      <PageHeader
        area={resource.area}
        title={resource.label}
        description={data ? `${data.pagination.total_items} ${filtered ? "matching" : "in total"}` : " "}
        actions={addButton}
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1 sm:max-w-xs">
          <Icon name="search" className="pointer-events-none absolute top-3 left-3 size-5 text-muted" />
          <input
            type="search"
            aria-label={`Search ${resource.label.toLowerCase()}`}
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
        {resource.filters?.map((filter) => (
          <FilterSelect
            key={filter.name}
            filter={filter}
            value={filters[filter.name] ?? ""}
            onChange={(value) => {
              setFilters((current) => ({ ...current, [filter.name]: value }));
              setPage(1);
            }}
          />
        ))}
        <div className="flex items-center gap-1">
          <select
            aria-label="Sort by"
            value={sortBy}
            onChange={(event) => {
              setSortBy(event.target.value);
              setDescending(false);
              setPage(1);
            }}
            className="field w-auto"
          >
            <option value="">Default order</option>
            {sortOptions(resource).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <IconButton
            icon="chevronDown"
            label={descending ? "Sorted descending. Switch to ascending" : "Sorted ascending. Switch to descending"}
            className={cx("transition-transform", !descending && "rotate-180")}
            disabled={!sortBy}
            onClick={() => {
              setDescending(!descending);
              setPage(1);
            }}
          />
        </div>
      </div>

      <div className="@container overflow-x-auto rounded-2xl border border-line bg-surface">
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : !data ? (
          <TableSkeleton />
        ) : data.items.length === 0 ? (
          filtered ? (
            <EmptyState
              title="Nothing matches"
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearch("");
                    setFilters({});
                    setPage(1);
                  }}
                >
                  Clear search and filters
                </Button>
              }
            />
          ) : (
            <EmptyState title={`No ${resource.label.toLowerCase()} yet`} seed={resource.path} action={addButton}>
              {resource.visibility
                ? `Added entries appear on the public site once they are ${resource.visibility.on.toLowerCase()}.`
                : "Added entries appear on the public site right away."}
            </EmptyState>
          )
        ) : (
          <table className={cx("w-full text-left @max-4xl:block", loading && "opacity-60")} aria-busy={loading}>
            <thead className="@max-4xl:sr-only">
              <tr className="border-b border-line text-sm text-muted">
                <th scope="col" className="px-4 py-3 font-medium">
                  {resource.singular.charAt(0).toUpperCase() + resource.singular.slice(1)}
                </th>
                {resource.columns.map((column) => (
                  <th
                    key={column.name}
                    scope="col"
                    className="px-4 py-3 font-medium whitespace-nowrap"
                    aria-sort={
                      column.sort && column.sort === sortBy ? (descending ? "descending" : "ascending") : undefined
                    }
                  >
                    {column.sort ? (
                      <button
                        type="button"
                        onClick={() => sortByColumn(column.sort!)}
                        className="inline-flex items-center gap-1 rounded hover:text-ink"
                      >
                        {column.label}
                        <Icon
                          name="chevronDown"
                          className={cx(
                            "size-4",
                            column.sort !== sortBy && "opacity-30",
                            column.sort === sortBy && !descending && "rotate-180",
                          )}
                        />
                      </button>
                    ) : (
                      column.label
                    )}
                  </th>
                ))}
                {resource.visibility && (
                  <th scope="col" className="px-4 py-3 font-medium">
                    {resource.visibility.on}
                  </th>
                )}
                <th scope="col" className="px-4 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line @max-4xl:block">
              {data.items.map((record) => (
                <RecordRow
                  key={record.id}
                  resource={resource}
                  record={record}
                  onOpen={(kind) => setDialog({ kind, record })}
                  onStatusChanged={finish}
                />
              ))}
            </tbody>
          </table>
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

      {dialog?.kind === "create" && (
        <RecordFormDialog resource={resource} onSaved={finish} onClose={() => setDialog(null)} />
      )}
      {(dialog?.kind === "edit" || dialog?.kind === "view") && (
        <RecordLoader resource={resource} listed={dialog.record} onClose={() => setDialog(null)}>
          {(record) =>
            dialog.kind === "edit" ? (
              <RecordFormDialog
                resource={resource}
                record={record}
                onSaved={finish}
                onClose={() => setDialog(null)}
              />
            ) : (
              <Dialog
                layout="side"
                title={recordTitle(resource, record)}
                onClose={() => setDialog(null)}
                footer={
                  <Button icon="edit" onClick={() => setDialog({ kind: "edit", record })}>
                    Edit
                  </Button>
                }
              >
                <RecordDetails resource={resource} record={record} />
              </Dialog>
            )
          }
        </RecordLoader>
      )}
      {dialog?.kind === "delete" && (
        <ConfirmDialog
          title={`Delete this ${resource.singular}?`}
          confirmLabel="Delete"
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            await adminRequest(`/${resource.path}/${dialog.record.id}`, { method: "DELETE" });
            finish("Deleted");
          }}
        >
          <p>
            <strong>{recordTitle(resource, dialog.record)}</strong> will be removed permanently.{" "}
            {resource.deleteNote}
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}

function RecordRow({
  resource,
  record,
  onOpen,
  onStatusChanged,
}: {
  resource: Resource;
  record: AdminRecord;
  onOpen: (kind: "view" | "edit" | "delete") => void;
  onStatusChanged: (message: string) => void;
}) {
  const name = recordTitle(resource, record);
  const subtitle = resource.subtitle ? (record[resource.subtitle] as string | null) : null;
  return (
    <tr className="@max-4xl:block @max-4xl:p-4 @4xl:hover:bg-bg">
      <td className="max-w-80 @max-4xl:block @4xl:px-4 @4xl:py-3">
        <div className="flex items-center gap-3">
          <RecordThumbnail resource={resource} record={record} />
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onOpen("view")}
              className="max-w-full truncate rounded text-left font-semibold underline-offset-4 hover:underline @max-4xl:whitespace-normal"
            >
              {name}
            </button>
            {subtitle && <p className="truncate text-sm text-muted">{subtitle}</p>}
          </div>
        </div>
      </td>
      {resource.columns.map((column) => (
        <td
          key={column.name}
          className="max-w-60 truncate @max-4xl:mt-1.5 @max-4xl:flex @max-4xl:max-w-none @max-4xl:gap-3 @max-4xl:text-sm @4xl:px-4 @4xl:py-3"
        >
          <span aria-hidden="true" className="w-28 shrink-0 text-muted @4xl:hidden">
            {column.label}
          </span>
          <span className="min-w-0 truncate">
            <CellValue column={column} record={record} />
          </span>
        </td>
      ))}
      {resource.visibility && (
        <td className="@max-4xl:mt-3 @max-4xl:block @4xl:px-4 @4xl:py-3">
          <VisibilitySwitch resource={resource} record={record} onChanged={onStatusChanged} />
        </td>
      )}
      <td className="@max-4xl:mt-2 @max-4xl:block @4xl:px-3 @4xl:py-2">
        <div className="flex @max-4xl:-ml-2.5 @4xl:justify-end">
          <IconButton icon="eye" label={`View ${name}`} onClick={() => onOpen("view")} />
          <IconButton icon="edit" label={`Edit ${name}`} onClick={() => onOpen("edit")} />
          <IconButton icon="trash" label={`Delete ${name}`} className="hover:text-danger" onClick={() => onOpen("delete")} />
        </div>
      </td>
    </tr>
  );
}

function VisibilitySwitch({
  resource,
  record,
  onChanged,
}: {
  resource: Resource;
  record: AdminRecord;
  onChanged: (message: string) => void;
}) {
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const { field, on, off } = resource.visibility!;
  const checked = record[field] === true;

  async function toggle() {
    setBusy(true);
    try {
      await adminRequest(`/${resource.path}/${record.id}/status`, {
        method: "PATCH",
        body: { [field]: !checked },
      });
      onChanged(`${recordTitle(resource, record)}: ${(checked ? off : on).toLowerCase()}`);
    } catch (error) {
      notify(describeError(error), "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`${on}: ${recordTitle(resource, record)}`}
      disabled={busy}
      onClick={toggle}
      className="inline-flex min-h-9 items-center gap-2.5 rounded-lg disabled:opacity-60"
    >
      <span
        className={cx(
          "flex h-6 w-10 items-center rounded-full p-0.5 transition-colors",
          checked ? "bg-jade" : "bg-control",
        )}
      >
        <span className={cx("size-5 rounded-full bg-white transition-transform", checked && "translate-x-4")} />
      </span>
      <span className="text-sm">{checked ? on : off}</span>
    </button>
  );
}

function FilterSelect({
  filter,
  value,
  onChange,
}: {
  filter: NonNullable<Resource["filters"]>[number];
  value: string;
  onChange: (value: string) => void;
}) {
  const props = {
    "aria-label": filter.label,
    value,
    className: "field w-auto max-w-full",
    onChange: (event: React.ChangeEvent<HTMLSelectElement>) => onChange(event.target.value),
  };
  if (filter.type === "reference") return <ReferenceFilter {...props} label={filter.label} resource={filter.resource} />;
  return (
    <select {...props}>
      <option value="">{filter.label}: any</option>
      <option value="true">{filter.yes}</option>
      <option value="false">{filter.no}</option>
    </select>
  );
}

function ReferenceFilter({
  label,
  resource,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; resource: string }) {
  const { options } = useReferenceOptions(resource);
  return (
    <select {...props}>
      <option value="">{label}: any</option>
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.name}
        </option>
      ))}
    </select>
  );
}

/** Reads the current version of a record before showing it, when the API can return one. */
function RecordLoader({
  resource,
  listed,
  onClose,
  children,
}: {
  resource: Resource;
  listed: AdminRecord;
  onClose: () => void;
  children: (record: AdminRecord) => React.ReactNode;
}) {
  const { data, error, reload } = useApi(`${resource.path}/${listed.id}`, async () =>
    resource.readable === false ? listed : adminRequest<AdminRecord>(`/${resource.path}/${listed.id}`),
  );
  if (data) return children(data);
  return (
    <Dialog layout="side" title={recordTitle(resource, listed)} onClose={onClose}>
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <div role="status" aria-label="Loading" className="space-y-5">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-14" />
          ))}
        </div>
      )}
    </Dialog>
  );
}

export function TableSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-3 p-4">
      {[1, 2, 3, 4, 5].map((item) => (
        <Skeleton key={item} className="h-12" />
      ))}
    </div>
  );
}

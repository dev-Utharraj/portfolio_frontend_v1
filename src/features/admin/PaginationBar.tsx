import { IconButton } from "@/components/ui/Button";
import type { Pagination } from "@/types/api";

export function PaginationBar({
  pagination,
  onPage,
  onLimit,
}: {
  pagination: Pagination;
  onPage: (page: number) => void;
  onLimit?: (limit: number) => void;
}) {
  const { page, limit, total_items, total_pages } = pagination;
  const from = total_items === 0 ? 0 : (page - 1) * limit + 1;
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-1 pt-4">
      <p className="text-sm text-muted">
        {from}–{Math.min(page * limit, total_items)} of {total_items}
      </p>
      <div className="flex items-center gap-1">
        {onLimit && (
          <label className="mr-3 flex items-center gap-2 text-sm text-muted">
            Rows
            <select
              value={limit}
              onChange={(event) => onLimit(Number(event.target.value))}
              className="field w-auto py-1.5"
            >
              {[10, 25, 50, 100].map((size) => (
                <option key={size}>{size}</option>
              ))}
            </select>
          </label>
        )}
        <IconButton icon="chevronLeft" label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)} />
        <span className="px-1 text-sm">
          {page} / {Math.max(1, total_pages)}
        </span>
        <IconButton icon="chevronRight" label="Next page" disabled={page >= total_pages} onClick={() => onPage(page + 1)} />
      </div>
    </div>
  );
}

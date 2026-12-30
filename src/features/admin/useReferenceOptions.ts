"use client";

import { useApi } from "@/hooks/useApi";
import { adminRequest } from "@/lib/api/admin";
import { MAX_PAGE_SIZE } from "@/lib/api/public";
import type { Paginated } from "@/types/api";

interface Option {
  id: number;
  name: string;
}

/** Every record of a named resource, for selects and filters. */
export function useReferenceOptions(resource: string) {
  const { data, error, loading } = useApi(resource, async () => {
    const options: Option[] = [];
    for (let page = 1; ; page += 1) {
      const result = await adminRequest<Paginated<Option>>(`/${resource}`, {
        query: { page, limit: MAX_PAGE_SIZE, sort_by: "name" },
      });
      options.push(...result.items);
      if (page >= result.pagination.total_pages) return options;
    }
  });
  return { options: data ?? [], error, loading };
}

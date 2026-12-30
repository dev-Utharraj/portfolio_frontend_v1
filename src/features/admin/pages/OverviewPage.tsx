"use client";

import Link from "next/link";
import { AreaBadge } from "@/components/brand/AreaBadge";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { Icon } from "@/components/ui/Icon";
import { useApi } from "@/hooks/useApi";
import { adminRequest } from "@/lib/api/admin";
import { ApiError, type Query } from "@/lib/api/http";
import { formatDateTime } from "@/lib/format";
import type { ContactInquiry, Paginated, Profile } from "@/types/api";
import { useAuth } from "../AuthProvider";
import { PageHeader } from "../PageHeader";
import { RESOURCES } from "../resources";

const count = async (path: string, query: Query = {}) =>
  (await adminRequest<Paginated<unknown>>(`/${path}`, { query: { ...query, limit: 1 } })).pagination
    .total_items;

async function loadOverview() {
  const [profile, inbox, unread, counts] = await Promise.all([
    adminRequest<Profile>("/profile").catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }),
    adminRequest<Paginated<ContactInquiry>>("/contact-inquiries", { query: { limit: 5 } }),
    count("contact-inquiries", { status: "new" }),
    Promise.all(
      RESOURCES.map(async ({ path, visibility }) => {
        const [total, hidden] = await Promise.all([
          count(path),
          visibility ? count(path, { [visibility.field]: false }) : null,
        ]);
        return { path, total, hidden };
      }),
    ),
  ]);
  return { profile, inbox, unread, counts };
}

export function OverviewPage() {
  const { state } = useAuth();
  const { data, error, reload } = useApi("overview", loadOverview);
  const firstName = state.status === "signed-in" ? state.admin.name.split(" ")[0] : "";

  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <>
      <PageHeader area="overview" title={`Hello, ${firstName}`} description="What’s on your portfolio" />
      {!data ? (
        <div role="status" aria-label="Loading" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="h-32" />
          ))}
        </div>
      ) : (
        <div className="space-y-10">
          {!data.profile && (
            <Link
              href="/admin/profile"
              className="flex items-center justify-between gap-4 rounded-2xl bg-sun p-5 text-midnight hover:brightness-95"
            >
              <span>
                <span className="block text-lg font-bold">Start with your profile</span>
                Your name and introduction are missing, so the home page has no opening yet.
              </span>
              <Icon name="arrowRight" />
            </Link>
          )}

          <section aria-labelledby="content-title">
            <h2 id="content-title" className="mb-4 text-xl font-bold">
              Content
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {RESOURCES.map((resource, index) => {
                const { total, hidden } = data.counts[index];
                return (
                  <li key={resource.path}>
                    <Link
                      href={`/admin/${resource.path}`}
                      className="flex h-full flex-col rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-control"
                    >
                      <span className="flex items-start justify-between">
                        <span className="font-display text-4xl leading-none font-extrabold">{total}</span>
                        <AreaBadge area={resource.area} />
                      </span>
                      <span className="mt-3 font-semibold">{resource.label}</span>
                      {hidden !== null && hidden > 0 && (
                        <span className="text-sm text-muted">
                          {hidden} {resource.visibility!.off.toLowerCase()}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="messages-title">
            <div className="mb-4 flex items-center gap-3">
              <h2 id="messages-title" className="text-xl font-bold">
                Recent messages
              </h2>
              {data.unread > 0 && (
                <span className="rounded-md bg-coral px-2 py-0.5 text-sm font-semibold text-midnight">
                  {data.unread} new
                </span>
              )}
              <Link
                href="/admin/messages"
                className="ml-auto font-semibold text-link underline-offset-4 hover:underline"
              >
                All messages
              </Link>
            </div>
            <div className="rounded-2xl border border-line bg-surface">
              {data.inbox.items.length === 0 ? (
                <p className="p-6 text-muted">
                  No messages yet. Anything sent through the contact form appears here.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {data.inbox.items.map((message) => (
                    <li key={message.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-5 py-4">
                      <p className="font-semibold">{message.name}</p>
                      <p className="order-last min-w-0 basis-full truncate text-muted sm:order-none sm:flex-1 sm:basis-0">
                        {message.subject ?? message.message}
                      </p>
                      <p className="ml-auto text-sm text-muted">{formatDateTime(message.created_at)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}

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
import type { Paginated, SiteSetting } from "@/types/api";
import { ConfirmDialog } from "../ConfirmDialog";
import { PageHeader } from "../PageHeader";
import { PaginationBar } from "../PaginationBar";
import { refreshPublicSite } from "../publish";
import { TableSkeleton } from "../resources/ResourcePage";
import { useToast } from "../Toasts";

/** Settings the public site reads (lib/site-settings.ts). Others are stored but have no effect. */
const KNOWN: { key: string; use: string; template: unknown }[] = [
  { key: "site_title", use: "Name in the header and browser tab", template: "" },
  { key: "site_description", use: "Description for search engines", template: "" },
  { key: "footer_text", use: "Text in the footer", template: "" },
  { key: "seo", use: "Title and description for search results and link previews", template: { title: "", description: "" } },
  { key: "theme", use: "Main colour as #rrggbb, and whether new visitors start in dark mode", template: { primary_color: "#ff014f", dark_mode: true } },
];

const KEY_PATTERN = /^[a-z0-9][a-z0-9_.-]{0,99}$/;

interface Draft {
  key: string;
  value: unknown;
  description: string;
  isNew: boolean;
}

export function SettingsPage() {
  const notify = useToast();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [deleting, setDeleting] = useState<SiteSetting | null>(null);

  const query = { page, limit: 50, search: useDebounced(search.trim()) };
  const { data, error, loading, reload } = useApi(JSON.stringify(query), () =>
    adminRequest<Paginated<SiteSetting>>("/settings", { query }),
  );
  const lastPage = Math.max(1, data?.pagination.total_pages ?? 1);
  if (data && !loading && page > lastPage) setPage(lastPage);

  useLayoutEffect(
    () => () => {
      setDraft(null);
      setDeleting(null);
    },
    [],
  );

  const missing =
    data && !query.search && data.pagination.total_pages <= 1
      ? KNOWN.filter(({ key }) => !data.items.some((item) => item.setting_key === key))
      : [];

  return (
    <>
      <PageHeader
        area="settings"
        title="Site settings"
        actions={
          <Button icon="plus" onClick={() => setDraft({ key: "", value: "", description: "", isNew: true })}>
            Add setting
          </Button>
        }
      />
      <input
        type="search"
        aria-label="Search settings"
        placeholder="Search settings"
        value={search}
        maxLength={100}
        onChange={(event) => {
          setSearch(event.target.value);
          setPage(1);
        }}
        className="field mb-4 sm:max-w-xs"
      />

      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : !data ? (
          <TableSkeleton />
        ) : data.items.length === 0 ? (
          <EmptyState title={query.search ? "Nothing matches" : "No settings yet"}>
            The public site uses your profile until you add settings.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-line">
            {data.items.map((setting) => (
              <li key={setting.id} className="flex items-start gap-2 py-4 pr-2 pl-5">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold break-all">{setting.setting_key}</p>
                  <p className="mt-0.5 line-clamp-3 font-mono text-sm break-all text-muted">
                    {typeof setting.setting_value === "string"
                      ? setting.setting_value
                      : JSON.stringify(setting.setting_value)}
                  </p>
                  {setting.description && <p className="mt-1 text-sm">{setting.description}</p>}
                </div>
                <IconButton
                  icon="edit"
                  label={`Edit ${setting.setting_key}`}
                  onClick={() =>
                    setDraft({
                      key: setting.setting_key,
                      value: setting.setting_value,
                      description: setting.description ?? "",
                      isNew: false,
                    })
                  }
                />
                <IconButton
                  icon="trash"
                  label={`Delete ${setting.setting_key}`}
                  className="hover:text-danger"
                  onClick={() => setDeleting(setting)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
      {data && data.pagination.total_pages > 1 && <PaginationBar pagination={data.pagination} onPage={setPage} />}

      {missing.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-bold">Settings the site can use</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {missing.map(({ key, use, template }) => (
              <li key={key} className="flex items-center justify-between gap-4 rounded-2xl bg-sunken p-4">
                <div className="min-w-0">
                  <p className="font-semibold">{key}</p>
                  <p className="text-sm text-muted">{use}</p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={`Set up ${key}`}
                  onClick={() => setDraft({ key, value: template, description: use, isNew: true })}
                >
                  Set up
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {draft && (
        <SettingDialog
          draft={draft}
          existingKeys={data?.items.map((item) => item.setting_key) ?? []}
          onClose={() => setDraft(null)}
          onSaved={() => {
            setDraft(null);
            notify("Setting saved");
            reload();
            refreshPublicSite();
          }}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete this setting?"
          confirmLabel="Delete"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await adminRequest(`/settings/${encodeURIComponent(deleting.setting_key)}`, { method: "DELETE" });
            setDeleting(null);
            notify("Setting deleted");
            reload();
            refreshPublicSite();
          }}
        >
          <p>
            <strong>{deleting.setting_key}</strong> will be removed and the site returns to its default.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}

function SettingDialog({
  draft,
  existingKeys,
  onSaved,
  onClose,
}: {
  draft: Draft;
  existingKeys: string[];
  onSaved: () => void;
  onClose: () => void;
}) {
  const id = useId();
  const [key, setKey] = useState(draft.key);
  const [format, setFormat] = useState<"text" | "json">(typeof draft.value === "string" ? "text" : "json");
  const [value, setValue] = useState(
    typeof draft.value === "string" ? draft.value : JSON.stringify(draft.value, null, 2),
  );
  const [description, setDescription] = useState(draft.description);
  const [errors, setErrors] = useState<{ key?: string; value?: string }>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(event: FormEvent) {
    event.preventDefault();
    const found: typeof errors = {};
    if (!KEY_PATTERN.test(key)) {
      found.key = "Use lowercase letters, digits, _ . and -, starting with a letter or digit.";
    } else if (draft.isNew && existingKeys.includes(key)) {
      found.key = "This setting already exists. Edit it from the list.";
    }
    let parsed: unknown = value;
    if (format === "json") {
      try {
        parsed = JSON.parse(value);
      } catch {
        found.value = "This isn’t valid JSON. Check quotes, commas and brackets.";
      }
    }
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    setFailure(null);
    try {
      await adminRequest(`/settings/${encodeURIComponent(key)}`, {
        method: "PUT",
        body: { setting_value: parsed, description: description.trim() || null },
      });
      onSaved();
    } catch (error) {
      setFailure(describeError(error));
      setBusy(false);
    }
  }

  return (
    <Dialog
      title={draft.isNew ? "Add setting" : `Edit ${draft.key}`}
      onClose={onClose}
      locked={busy}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form={`${id}-form`} busy={busy}>
            Save setting
          </Button>
        </>
      }
    >
      <form id={`${id}-form`} noValidate onSubmit={save} className="space-y-5">
        <FormField id={`${id}-key`} label="Key" required error={errors.key}>
          {(props) => (
            <input
              {...props}
              value={key}
              readOnly={!draft.isNew}
              maxLength={100}
              onChange={(event) => setKey(event.target.value)}
              className="field font-mono read-only:bg-sunken"
            />
          )}
        </FormField>
        <FormField id={`${id}-format`} label="Value type" required>
          {(props) => (
            <select
              {...props}
              value={format}
              onChange={(event) => setFormat(event.target.value as typeof format)}
              className="field"
            >
              <option value="text">Text</option>
              <option value="json">JSON (object, list, number, true or false)</option>
            </select>
          )}
        </FormField>
        <FormField id={`${id}-value`} label="Value" required error={errors.value}>
          {(props) => (
            <textarea
              {...props}
              rows={format === "json" ? 7 : 3}
              value={value}
              spellCheck={format === "text"}
              onChange={(event) => setValue(event.target.value)}
              className={`field ${format === "json" ? "font-mono" : ""}`}
            />
          )}
        </FormField>
        <FormField id={`${id}-description`} label="Note">
          {(props) => (
            <input
              {...props}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="field"
            />
          )}
        </FormField>
        {failure && <Notice tone="error">{failure}</Notice>}
      </form>
    </Dialog>
  );
}

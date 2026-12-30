"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Notice } from "@/components/ui/feedback";
import { adminRequest } from "@/lib/api/admin";
import { ConfirmDialog } from "../ConfirmDialog";
import { FieldInput } from "../forms/FieldInput";
import { useRecordForm } from "../forms/useRecordForm";
import type { AdminRecord, Resource } from "./types";

/** Creates a record, or edits the given one. */
export function RecordFormDialog({
  resource,
  record,
  onSaved,
  onClose,
}: {
  resource: Resource;
  record?: AdminRecord;
  onSaved: (message: string) => void;
  onClose: () => void;
}) {
  const formId = useId();
  const [confirmingClose, setConfirmingClose] = useState(false);
  // A slug is generated only on creation, so it can't be cleared afterwards.
  const [fields] = useState(() =>
    record
      ? resource.fields.map((field) =>
          field.type === "text" && field.slug
            ? { ...field, required: true, help: "The project’s address. Changing it breaks existing links." }
            : field,
        )
      : resource.fields,
  );
  const noun = resource.singular;

  const { formRef, ...form } = useRecordForm({
    fields,
    record,
    check: resource.check,
    save: async (payload) => {
      if (record) {
        await adminRequest(`/${resource.path}/${record.id}`, { method: "PUT", body: payload });
      } else {
        await adminRequest(`/${resource.path}`, { method: "POST", body: payload });
      }
      onSaved(record ? "Changes saved" : `${noun.charAt(0).toUpperCase()}${noun.slice(1)} added`);
    },
  });

  return (
    <Dialog
      layout="side"
      title={record ? `Edit ${noun}` : `Add ${noun}`}
      locked={form.saving}
      onClose={() => (form.dirty ? setConfirmingClose(true) : onClose())}
      footer={
        <>
          {form.failure && (
            <Notice tone="error" className="w-full">
              {form.failure}
            </Notice>
          )}
          <Button
            variant="secondary"
            disabled={form.saving}
            onClick={() => (form.dirty ? setConfirmingClose(true) : onClose())}
          >
            Cancel
          </Button>
          <Button type="submit" form={formId} busy={form.saving} disabled={Boolean(record) && !form.dirty}>
            {record ? "Save changes" : `Add ${noun}`}
          </Button>
        </>
      }
    >
      <form id={formId} ref={formRef} noValidate onSubmit={form.submit} className="space-y-6">
        {fields.map((field) => (
          <FieldInput
            key={field.name}
            field={field}
            value={form.values[field.name]}
            errors={form.errors}
            onChange={(value) => form.setValue(field.name, value)}
          />
        ))}
      </form>
      {confirmingClose && (
        <ConfirmDialog
          title="Discard your changes?"
          confirmLabel="Discard changes"
          onConfirm={onClose}
          onClose={() => setConfirmingClose(false)}
        >
          <p>What you entered hasn’t been saved.</p>
        </ConfirmDialog>
      )}
    </Dialog>
  );
}

"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { describeError } from "@/lib/api/http";
import type { MediaAsset } from "@/types/api";
import { useToast } from "../Toasts";
import { UPLOAD_TYPES, uploadMedia } from "./upload";

export function UploadButton({
  accept = UPLOAD_TYPES,
  onUploaded,
  variant = "primary",
}: {
  accept?: string;
  onUploaded: (asset: MediaAsset) => void;
  variant?: "primary" | "secondary";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const notify = useToast();

  async function upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    // Lets the same file be chosen again after a failure.
    input.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const asset = await uploadMedia(file);
      notify("File uploaded");
      onUploaded(asset);
    } catch (error) {
      notify(describeError(error), "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        hidden
        accept={accept}
        onChange={(event) => upload(event.currentTarget)}
      />
      <Button variant={variant} icon="upload" busy={busy} onClick={() => inputRef.current?.click()}>
        {busy ? "Uploading" : "Upload file"}
      </Button>
    </>
  );
}

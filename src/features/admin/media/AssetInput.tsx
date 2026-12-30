"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { RemoteImage } from "@/components/ui/RemoteImage";
import { isWebUrl } from "@/lib/validation";
import { MediaPicker } from "./MediaPicker";

/** A URL field that can also be filled from the media library. */
export function AssetInput({
  controlProps,
  accept,
  onSelect,
}: {
  controlProps: InputHTMLAttributes<HTMLInputElement> & { value: string };
  accept: "image" | "document";
  onSelect: (url: string) => void;
}) {
  const [picking, setPicking] = useState(false);
  const url = controlProps.value.trim();
  return (
    <div className="flex flex-wrap items-center gap-3">
      {accept === "image" && (
        <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-sunken text-muted">
          <RemoteImage src={isWebUrl(url) ? url : null} alt="" fallback={<Icon name="image" />} />
        </span>
      )}
      <input
        {...controlProps}
        className="field min-w-40 flex-1"
        inputMode="url"
        placeholder="https://"
        maxLength={2048}
      />
      <Button variant="secondary" onClick={() => setPicking(true)}>
        Choose file
      </Button>
      {picking && (
        <MediaPicker
          accept={accept}
          onClose={() => setPicking(false)}
          onSelect={(asset) => {
            onSelect(asset.file_url);
            setPicking(false);
          }}
        />
      )}
    </div>
  );
}

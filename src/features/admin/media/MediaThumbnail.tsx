import { Icon } from "@/components/ui/Icon";
import { RemoteImage } from "@/components/ui/RemoteImage";
import type { MediaAsset } from "@/types/api";

export function MediaThumbnail({ asset }: { asset: MediaAsset }) {
  const isImage = asset.mime_type.startsWith("image/");
  return (
    <span className="relative flex aspect-4/3 items-center justify-center bg-sunken text-muted">
      <RemoteImage
        src={isImage ? asset.file_url : null}
        alt={asset.alt_text ?? ""}
        fallback={<Icon name={isImage ? "image" : "document"} className="size-9" />}
      />
    </span>
  );
}

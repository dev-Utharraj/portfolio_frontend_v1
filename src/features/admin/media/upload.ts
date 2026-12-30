import { adminRequest } from "@/lib/api/admin";
import type { MediaAsset } from "@/types/api";

export const IMAGE_TYPES = "image/jpeg,image/png,image/gif,image/webp";
export const UPLOAD_TYPES = `${IMAGE_TYPES},application/pdf`;

export function uploadMedia(file: File, altText = ""): Promise<MediaAsset> {
  const body = new FormData();
  body.set("file", file);
  if (altText.trim()) body.set("alt_text", altText.trim());
  return adminRequest<MediaAsset>("/media/upload", { method: "POST", body });
}

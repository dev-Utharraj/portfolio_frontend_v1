import { getAccessToken } from "@/lib/api/admin";
import { publishChanges } from "./actions";

/** Best effort: if this fails, the public site still picks the change up within a minute. */
export function refreshPublicSite() {
  const token = getAccessToken();
  if (token) publishChanges(token).catch(() => {});
}

import { PillLink } from "@/components/site/Pill";
import { SiteMessage } from "@/components/site/primitives";

/** For unpublished projects. It keeps the header and footer around the message. */
export default function SiteNotFound() {
  return (
    <SiteMessage title="This page doesn’t exist" action={<PillLink href="/">Go to the home page</PillLink>}>
      It may have been moved or unpublished.
    </SiteMessage>
  );
}

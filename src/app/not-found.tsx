import type { Metadata } from "next";
import { Container, NotFoundPage } from "@pixxl-tools/components/server";
import { messages } from "@/i18n/messages";
import { buildNotFoundMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildNotFoundMetadata();

/** The house 404: library heading and copy, "Back to home" plus one site link. */
export default function NotFound() {
  return (
    <Container className="site-status-page" maxWidth="full">
      <NotFoundPage secondaryLink={{ href: "/#about", label: messages.shell.aboutSandbox }} />
    </Container>
  );
}

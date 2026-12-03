import type { Metadata } from "next";
import { Container, NotFoundPage } from "@pixxl-tools/components/server";
import { en } from "@pixxl-tools/components/locales/en";
import { messages } from "@/i18n/messages";

// The root title template adds " – particles-canvas"; Next adds
// `<meta name="robots" content="noindex">` to not-found responses itself.
export const metadata: Metadata = {
  title: String(en.notFoundPage.title),
};

/** The house 404: library heading and copy, "Back to home" plus one site link. */
export default function NotFound() {
  return (
    <Container className="site-status-page" maxWidth="full">
      <NotFoundPage secondaryLink={{ href: "/#about", label: messages.shell.aboutSandbox }} />
    </Container>
  );
}

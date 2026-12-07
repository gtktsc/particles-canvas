import { FooterBar } from "@pixxl-tools/components/server";
import { AUTHOR_NAME, EXTERNAL_LINKS } from "@/lib/site";

/**
 * The house footer (credit, licence, source, support), rendered on the server: it holds no
 * client state, so it ships as HTML inside the client SiteShell. `year` is the build's year,
 * never a visitor's clock.
 */
export function SiteFooter({ year }: { year: number }) {
  return (
    <FooterBar
      author={{ href: EXTERNAL_LINKS.author, name: AUTHOR_NAME }}
      copyright={{ owner: AUTHOR_NAME, year }}
      license={{ href: EXTERNAL_LINKS.license, name: "MIT" }}
      source={{ href: EXTERNAL_LINKS.source }}
      support={{ href: EXTERNAL_LINKS.support }}
      width="full"
    />
  );
}

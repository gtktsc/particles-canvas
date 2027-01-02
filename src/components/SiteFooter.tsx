import { FooterBar, Link } from "@pixxl-tools/components/server";
import { EXTERNAL_LINKS } from "@/lib/site";

/**
 * The house footer (copyright, licence, source, support), rendered on the server: it holds no
 * client state, so it ships as HTML inside the client SiteShell. `year` is the build's year,
 * never a visitor's clock.
 */
export function SiteFooter({ year }: { year: number }) {
  return (
    <FooterBar
      copyright={{ owner: <Link href={EXTERNAL_LINKS.author}>gtktsc.com</Link>, year }}
      license={{ href: EXTERNAL_LINKS.license, name: "MIT" }}
      source={{ href: EXTERNAL_LINKS.source }}
      support={{ href: EXTERNAL_LINKS.support }}
      width="full"
    />
  );
}

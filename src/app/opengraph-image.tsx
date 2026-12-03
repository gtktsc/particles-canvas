import { ImageResponse } from "next/og";
import { getThemeColors } from "@pixxl-tools/components/tokens";
import { AppIconArt } from "@/components/AppIconArt";
import { SITE_ACCENT, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const alt = `${SITE_NAME} – ${SITE_TAGLINE}`;
export const size = { height: 630, width: 1200 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const colors = getThemeColors("dark", SITE_ACCENT);

  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background: colors.background,
          color: colors.text,
          display: "flex",
          gap: 56,
          height: "100%",
          padding: 80,
          width: "100%",
        }}
      >
        <AppIconArt rounded size={220} />
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -2 }}>{SITE_NAME}</div>
          <div style={{ color: colors["text-muted"], fontSize: 38 }}>{SITE_TAGLINE}</div>
          <div style={{ color: colors["accent-text"], fontSize: 28 }}>
            particles-canvas.gtktsc.com
          </div>
        </div>
      </div>
    ),
    size
  );
}

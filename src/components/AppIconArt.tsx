import { getThemeColors } from "@pixxl-tools/components/tokens";
import { SITE_ACCENT } from "@/lib/site";

const light = getThemeColors("light", SITE_ACCENT);
const dark = getThemeColors("dark", SITE_ACCENT);

/** Icon artwork for next/og (Satori): an orbit ring with three particles on the accent color. */
export function AppIconArt({ size, rounded = false }: { rounded?: boolean; size: number }) {
  const unit = size / 24;
  const particle = (x: number, y: number, radius: number, color: string) => (
    <div
      style={{
        background: color,
        borderRadius: "50%",
        height: radius * 2 * unit,
        left: (x - radius) * unit,
        position: "absolute",
        top: (y - radius) * unit,
        width: radius * 2 * unit,
      }}
    />
  );

  return (
    <div
      style={{
        background: light.accent,
        borderRadius: rounded ? size * 0.22 : 0,
        display: "flex",
        height: size,
        position: "relative",
        width: size,
      }}
    >
      <div
        style={{
          border: `${Math.max(1, 1.4 * unit)}px solid ${light["on-accent"]}`,
          borderRadius: "50%",
          height: 14 * unit,
          left: 5 * unit,
          opacity: 0.9,
          position: "absolute",
          top: 5 * unit,
          width: 14 * unit,
        }}
      />
      {particle(9, 10, 2.4, dark["danger-text"])}
      {particle(15, 14.5, 2.4, dark["info-text"])}
      {particle(15, 8.5, 1.5, light["on-accent"])}
    </div>
  );
}

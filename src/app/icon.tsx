import { ImageResponse } from "next/og";
import { AppIconArt } from "@/components/AppIconArt";

const SIZES = [32, 192, 512] as const;

export function generateImageMetadata() {
  return SIZES.map((size) => ({
    contentType: "image/png",
    id: String(size),
    size: { height: size, width: size },
  }));
}

export default async function Icon({ id }: { id: Promise<string> }) {
  const size = Number(await id);

  return new ImageResponse(<AppIconArt rounded={size <= 32} size={size} />, {
    height: size,
    width: size,
  });
}

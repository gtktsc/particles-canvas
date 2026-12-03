import { ImageResponse } from "next/og";
import { AppIconArt } from "@/components/AppIconArt";

export const size = { height: 180, width: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(<AppIconArt size={180} />, size);
}

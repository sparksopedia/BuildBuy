import { ImageResponse } from "next/og";
import { loadGoogleFont } from "./opengraph-image";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const font = await loadGoogleFont("DM Sans", 800, "B/");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1E293B",
          color: "#ffffff",
          fontSize: 86,
          fontWeight: 800,
          letterSpacing: -4,
        }}
      >
        <span>B</span><span style={{ color: "#3B82F6" }}>/</span><span>B</span>
      </div>
    ),
    {
      ...size,
      ...(font ? { fonts: [{ name: "DM Sans", data: font, style: "normal" as const, weight: 800 as const }] } : {}),
    }
  );
}

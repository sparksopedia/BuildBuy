import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { LogoMark } from "@/lib/logo-mark";

export const alt =
  "Build or Buy — The free build vs. buy decision framework for product, engineering, and business teams";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The image renderer reads .woff but not .woff2.
const loadFont = (file: string) => readFile(join(process.cwd(), "src/app/fonts", file));

export default async function Image() {
  const [fraunces, dmSansRegular, dmSansBold] = await Promise.all([
    loadFont("fraunces-latin-700-normal.woff"),
    loadFont("dm-sans-latin-400-normal.woff"),
    loadFont("dm-sans-latin-600-normal.woff"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 88px",
          background:
            "linear-gradient(135deg, #0F172A 0%, #1E293B 45%, #334155 100%)",
          color: "#ffffff",
          fontFamily: "DM Sans",
          position: "relative",
        }}
      >
        {/* Decorative accent ring */}
        <div
          style={{
            position: "absolute",
            top: -140,
            right: -140,
            width: 420,
            height: 420,
            borderRadius: "50%",
            background: "rgba(59, 130, 246, 0.12)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -100,
            left: -100,
            width: 280,
            height: 280,
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.04)",
            display: "flex",
          }}
        />

        {/* Top row: brand mark */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 60,
              height: 60,
              borderRadius: 12,
              background: "#1E293B",
              border: "1.5px solid rgba(255,255,255,0.18)",
            }}
          >
            <LogoMark size={56} />
          </div>
          <div
            style={{
              fontFamily: "DM Sans",
              fontWeight: 600,
              fontSize: 22,
              color: "rgba(255,255,255,0.78)",
              letterSpacing: 0.3,
              display: "flex",
            }}
          >
            buildorbuy.app
          </div>
        </div>

        {/* Middle: headline — matches the site hero h1 */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: "Fraunces",
            fontWeight: 700,
            fontSize: 96,
            lineHeight: 1.15,
            letterSpacing: -1.5,
          }}
        >
          <div style={{ color: "#ffffff", display: "flex" }}>
            The free build vs. buy
          </div>
          <div style={{ color: "#93C5FD", display: "flex" }}>
            decision framework.
          </div>
        </div>

        {/* Bottom row: feature bullets */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 40,
            fontFamily: "DM Sans",
            fontWeight: 600,
            fontSize: 22,
            color: "#93C5FD",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                background: "#93C5FD",
                display: "flex",
              }}
            />
            Structured rubrics
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                background: "#93C5FD",
                display: "flex",
              }}
            />
            Multi-stakeholder scoring
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                background: "#93C5FD",
                display: "flex",
              }}
            />
            Free & ad-free
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Fraunces", data: fraunces, style: "normal", weight: 700 },
        { name: "DM Sans", data: dmSansRegular, style: "normal", weight: 400 },
        { name: "DM Sans", data: dmSansBold, style: "normal", weight: 600 },
      ],
    }
  );
}

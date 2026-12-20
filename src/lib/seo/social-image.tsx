/* eslint-disable @next/next/no-img-element -- ImageResponse renders Satori <img>, not DOM images */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const socialImageAlt =
  "KrishiHaat — fresh harvest, direct from farmers. Pre-order seasonal produce from verified farmer groups across Bangladesh.";

export const socialImageSize = {
  width: 1200,
  height: 630,
};

export const socialImageContentType = "image/png";

const COLORS = {
  cream: "#F7F5EC",
  forest: "#174D35",
  leaf: "#76A94C",
  muted: "#5C6E62",
  brand100: "#E4F0E6",
};

/**
 * Branded 1200×630 social preview used by both opengraph-image.tsx and
 * twitter-image.tsx. Fonts, the app mark (rendered from src/app/icon.svg)
 * and the hero photograph are read from the repository at build time — no
 * runtime external asset URLs.
 */
export async function renderSocialImage(): Promise<ImageResponse> {
  const [soraBold, dmSansRegular, mark, photo] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/fonts/Sora-Bold.ttf")),
    readFile(join(process.cwd(), "src/assets/fonts/DMSans-Regular.ttf")),
    readFile(join(process.cwd(), "src/assets/og/krishihaat-mark.png")),
    readFile(join(process.cwd(), "src/assets/og/krishihaat-social.jpg")),
  ]);

  const markSrc = `data:image/png;base64,${mark.toString("base64")}`;
  const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: COLORS.cream,
          fontFamily: "DM Sans",
        }}
      >
        {/* Left editorial panel */}
        <div
          style={{
            width: 700,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 56px 56px 64px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <img src={markSrc} width={64} height={64} alt="" />
            <span
              style={{
                fontFamily: "Sora",
                fontSize: 38,
                fontWeight: 700,
                color: COLORS.forest,
                letterSpacing: "-0.02em",
              }}
            >
              KrishiHaat
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                width: 64,
                height: 6,
                borderRadius: 999,
                backgroundColor: COLORS.leaf,
                marginBottom: 28,
              }}
            />
            <div
              style={{
                display: "flex",
                fontFamily: "Sora",
                fontSize: 66,
                fontWeight: 700,
                lineHeight: 1.06,
                letterSpacing: "-0.03em",
                color: COLORS.forest,
                maxWidth: 580,
              }}
            >
              Fresh harvest, direct from farmers.
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 24,
                fontFamily: "DM Sans",
                fontSize: 25,
                lineHeight: 1.4,
                color: COLORS.muted,
                maxWidth: 540,
              }}
            >
              Pre-order seasonal produce from verified farmer groups across
              Bangladesh.
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                backgroundColor: COLORS.brand100,
                borderRadius: 999,
                padding: "10px 18px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  backgroundColor: COLORS.leaf,
                }}
              />
              <span style={{ fontSize: 20, color: COLORS.forest }}>
                Harvest pre-orders · Farm to home
              </span>
            </div>
          </div>
        </div>

        {/* Right photo panel */}
        <div
          style={{
            width: 500,
            height: "100%",
            display: "flex",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <img
            src={photoSrc}
            width={500}
            height={630}
            alt=""
            style={{ objectFit: "cover", width: 500, height: 630 }}
          />
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              background:
                "linear-gradient(180deg, rgba(11,46,31,0) 55%, rgba(11,46,31,0.55) 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 8,
              backgroundColor: COLORS.forest,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 32,
              bottom: 32,
              right: 32,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span
              style={{
                fontFamily: "Sora",
                fontSize: 22,
                fontWeight: 700,
                color: COLORS.cream,
              }}
            >
              Farm to home
            </span>
            <span
              style={{
                fontSize: 17,
                color: "rgba(247,245,236,0.85)",
                marginTop: 4,
              }}
            >
              Paid before harvest. Delivered after picking.
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...socialImageSize,
      fonts: [
        { name: "Sora", data: soraBold, style: "normal", weight: 700 },
        { name: "DM Sans", data: dmSansRegular, style: "normal", weight: 400 },
      ],
    },
  );
}

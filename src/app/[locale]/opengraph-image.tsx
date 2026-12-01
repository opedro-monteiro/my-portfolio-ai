import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { SITE_NAME } from "@/lib/site";

export const alt = SITE_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BACKGROUND = "#0b0b0b";
const FOREGROUND = "#f4f3f1";
const MUTED = "#a3a29f";
const PRIMARY = "#f5c451";
const BORDER = "#ffffff14";

// Read once at module scope: the portrait does not depend on the request.
const portrait = readFile(join(process.cwd(), "src/assets/og-portrait.png"), "base64");

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function OpengraphImage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta" });
  const photo = `data:image/png;base64,${await portrait}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: BACKGROUND,
          color: FOREGROUND,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -120,
            top: 60,
            width: 640,
            height: 640,
            borderRadius: 9999,
            background: `radial-gradient(circle, ${PRIMARY}33 0%, ${BACKGROUND}00 70%)`,
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 680,
            padding: "64px 0 64px 72px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: MUTED }}>
            <div style={{ width: 12, height: 12, borderRadius: 9999, background: PRIMARY }} />
            monteirodev.com
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>
              Pedro Monteiro
            </div>
            <div style={{ fontSize: 34, color: PRIMARY, lineHeight: 1.2 }}>Applied AI Engineer</div>
            <div style={{ fontSize: 26, color: MUTED, lineHeight: 1.4, maxWidth: 580 }}>
              {t("tagline")}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 22,
              color: MUTED,
              borderTop: `1px solid ${BORDER}`,
              paddingTop: 24,
              width: 560,
            }}
          >
            {t("label")}
          </div>
        </div>

        <img
          src={photo}
          alt=""
          width={601}
          height={630}
          style={{ position: "absolute", right: -20, bottom: 0 }}
        />
      </div>
    ),
    size,
  );
}

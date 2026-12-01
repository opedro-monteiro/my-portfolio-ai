import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import * as rootParams from "next/root-params";
import { routing } from "@/i18n/routing";
import { ChatProvider } from "@/components/ai-chat/ChatProvider";
import { INTRO_SCRIPT } from "@/components/intro/intro-seen";
import { OG_LOCALE, SITE_NAME, SITE_URL } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await rootParams.locale()) as (typeof routing.locales)[number];
  const t = await getTranslations({ locale, namespace: "Meta" });
  const description = t("description");

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
    description,
    authors: [{ name: "Pedro Monteiro", url: SITE_URL }],
    creator: "Pedro Monteiro",
    keywords: t("keywords").split(", "),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: SITE_NAME,
      description,
      locale: OG_LOCALE[locale],
      url: `/${locale}`,
    },
    twitter: {
      card: "summary_large_image",
      title: SITE_NAME,
      description,
    },
    appleWebApp: { title: "Pedro Monteiro" },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0b" },
    { media: "(prefers-color-scheme: light)", color: "#fafaf9" },
  ],
};

// Runs before first paint: stored choice, else the OS preference.
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';var d=document.documentElement;d.dataset.theme=t;d.style.colorScheme=t}catch(e){}})()`;

// Pre-render every locale at build time instead of rendering per request.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = {
  children: React.ReactNode;
};
export default async function RootLayout({ children }: Readonly<Props>) {
  const locale = await rootParams.locale();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider>
          <ChatProvider>{children}</ChatProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

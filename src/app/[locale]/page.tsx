import type { Metadata } from "next";
import * as rootParams from "next/root-params";
import { About } from "@/components/about/About";
import { AnnouncementBar } from "@/components/header/AnnouncementBar";
import { Beyond } from "@/components/beyond/Beyond";
import { Contact } from "@/components/contact/Contact";
import { Experience } from "@/components/experience/Experience";
import { Header } from "@/components/header/Header";
import { Hero } from "@/components/hero/Hero";
import { IntroLoader } from "@/components/intro/IntroLoader";
import { IntroProvider } from "@/components/intro/IntroProvider";
import { Projects } from "@/components/projects/Projects";
import { Skills } from "@/components/skills/Skills";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { localeAlternates } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: localeAlternates(await rootParams.locale()) };
}

export default function HomePage() {
  return (
    <IntroProvider>
      <SmoothScroll />
      <IntroLoader />
      <AnnouncementBar />
      <div className="relative mx-auto w-full max-w-[1456px] px-2">
        <div className="border-x border-border bg-background print:border-none">
          <Header />
          <main>
            <Hero />
            <About />
            <Beyond />
            <Projects />
            <Experience />
            <Skills />
            <Contact />
          </main>
        </div>
      </div>
    </IntroProvider>
  );
}

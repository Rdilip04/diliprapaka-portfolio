import type { Metadata } from "next";
import { QuietlyMonth, QuietlyPrice, QuietlyPromises } from "@/components/case-study/quietly-choices";
import { QuietlyOpening } from "@/components/case-study/quietly-opening";
import { QuietlyEvening, QuietlyFilm, QuietlyProblem, QuietlyStorm } from "@/components/case-study/quietly-problem";
import { Finding } from "@/components/case-study/words";
import { Contact } from "@/components/contact/contact";
import { Nav } from "@/components/nav/nav";
import { Near } from "@/components/wall/near";
import { Wall } from "@/components/wall/wall";
import { NextStepPoster } from "@/components/work/nextstep-poster";

// Every fact comes from Quietly's own LOG.md. It is a concept nobody has used:
// say so, and never write a guess as a finding.

const FIGMA_URL = "https://www.figma.com/design/1eIw6RUoX8BcFC12ZJ3brS";

export const metadata: Metadata = {
  title: "Quietly: bedtime phone app case study",
  description:
    "An iPhone app concept for putting your phone down at bedtime, where a late night costs you nothing. The rules, the mistakes and what isn’t proven yet.",
  openGraph: {
    type: "article",
    siteName: "Dilip Rapaka",
    url: "/work/quietly",
    title: "Quietly by Dilip Rapaka",
    description: "An iPhone app concept for putting your phone down at bedtime.",
  },
};

const UNPROVEN = [
  { point: "It’s all still a guess.", why: "There’s no user research behind it, and every review came from the same AI. A person would catch different things." },
  { point: "The video may still win.", why: "A grove you’ll see in the morning might not beat the next video. That’s my riskiest guess, so I’d test it first, with people keeping a diary for two weeks." },
  { point: "The reward could backfire.", why: "People might pick up the phone at night to check on Nori. The iPhone can count that, so I’d watch for it." },
];

export default function QuietlyCaseStudy() {
  return (
    <>
      <Wall />
      <Nav />
      <div className="relative">
        <div aria-hidden className="plaster absolute inset-0 -z-10" />
        <main id="main">
          <QuietlyOpening />
          <Near><QuietlyFilm /></Near>
          <Near><QuietlyProblem /></Near>
          <Near><QuietlyEvening /></Near>
          <Near><QuietlyStorm /></Near>
          <Near><QuietlyMonth /></Near>
          <Near><QuietlyPrice /></Near>
          <Near><QuietlyPromises /></Near>
          <Near>
            <section id="result" data-hour="2.8" className="gutter py-16 lg:py-20">
              <Finding>Nobody has used it yet</Finding>
              <ul className="mt-8 grid max-w-[33em] gap-6 text-[clamp(1.375rem,1.95vw,2rem)] leading-[1.32] tracking-[-0.015em] text-ink lg:mt-10 lg:gap-8">
                {UNPROVEN.map(({ point, why }) => (
                  <li key={point} className="text-pretty"><b>{point}</b> {why}</li>
                ))}
                <li className="text-pretty">
                  <b>The Figma file is behind.</b> It still has the storms and the subscription.{" "}
                  <a href={FIGMA_URL} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap font-semibold underline decoration-cobalt decoration-[3px] underline-offset-[0.25em] transition-[text-decoration-thickness] duration-200 hover:decoration-[5px]">
                    Open it anyway<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              </ul>
            </section>
          </Near>
          <Near>
            <section id="next" data-hour="3" className="overflow-x-clip gutter py-16 lg:py-20">
              <Finding>Next project</Finding>
              <ul className="mt-8 lg:mt-10"><NextStepPoster /></ul>
            </section>
          </Near>
        </main>
        <Near><Contact /></Near>
      </div>
    </>
  );
}

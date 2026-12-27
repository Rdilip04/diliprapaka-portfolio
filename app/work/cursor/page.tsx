import type { Metadata } from "next";
import { CursorDesign, CursorIdeas } from "@/components/case-study/cursor-design";
import { CursorOpening } from "@/components/case-study/cursor-opening";
import { CursorProblem } from "@/components/case-study/cursor-problem";
import { CursorBreaks, CursorFix, CursorTesting } from "@/components/case-study/cursor-testing";
import { Finding } from "@/components/case-study/words";
import { Contact } from "@/components/contact/contact";
import { Nav } from "@/components/nav/nav";
import { Near } from "@/components/wall/near";
import { Wall } from "@/components/wall/wall";
import { QuietlyPoster } from "@/components/work/quietly-poster";

// Every number comes from Dilip's project log. This is a concept: say so, and
// never imply it is Cursor's work or that it shipped.

export const metadata: Metadata = {
  title: "Cursor: a designer's first edit, case study",
  description:
    "A concept that lets designers edit a page while Cursor is still building it. Tested with three designers, who showed the real problem was the wait.",
  openGraph: {
    type: "article",
    siteName: "Dilip Rapaka",
    url: "/work/cursor",
    title: "Cursor concept by Dilip Rapaka",
    description: "A concept that lets designers edit a page while Cursor is still building it.",
  },
};

const UNPROVEN = [
  { point: "I didn’t retest this version.", why: "Finding the first three people took a week. It’s built on what they showed me, but nobody has used it yet." },
  { point: "I’d look for true beginners.", why: "Designers who have never used a code tool are who this is for, and nobody in my test was one." },
  { point: "I’d try my tasks on one person first.", why: "I lost my first round to confusing instructions, and finding people is the slow part." },
  { point: "The prototype is a stand-in.", why: "The full build is a timer, and there’s no real AI behind it." },
];

export default function CursorCaseStudy() {
  return (
    <>
      <Wall />
      <Nav />
      <div className="relative">
        <div aria-hidden className="plaster absolute inset-0 -z-10" />
        <main id="main">
          <CursorOpening />
          <Near><CursorProblem /></Near>
          <Near><CursorIdeas /></Near>
          <Near><CursorDesign /></Near>
          <Near><CursorBreaks /></Near>
          <Near><CursorTesting /></Near>
          <Near><CursorFix /></Near>
          <Near>
            <section id="result" data-hour="2.8" className="gutter py-16 lg:py-20">
              <Finding>Not proven yet</Finding>
              <ul className="mt-8 grid max-w-[33em] gap-6 text-[clamp(1.375rem,1.95vw,2rem)] leading-[1.32] tracking-[-0.015em] text-ink lg:mt-10 lg:gap-8">
                {UNPROVEN.map(({ point, why }) => (
                  <li key={point} className="text-pretty"><b>{point}</b> {why}</li>
                ))}
              </ul>
            </section>
          </Near>
          <Near>
            <section id="next" data-hour="3" className="overflow-x-clip gutter py-16 lg:py-20">
              <Finding>Next project</Finding>
              <ul className="mt-8 lg:mt-10"><QuietlyPoster /></ul>
            </section>
          </Near>
        </main>
        <Near><Contact /></Near>
      </div>
    </>
  );
}

import type { Metadata } from "next";
import { NextStepOpening } from "@/components/case-study/nextstep-opening";
import { NextStepResearch } from "@/components/case-study/nextstep-research";
import { NextStepCommunity, NextStepExercises, NextStepHome, NextStepStyle } from "@/components/case-study/nextstep-screens";
import { NextStepTesting } from "@/components/case-study/nextstep-testing";
import { Finding } from "@/components/case-study/words";
import { Contact } from "@/components/contact/contact";
import { Nav } from "@/components/nav/nav";
import { Near } from "@/components/wall/near";
import { Wall } from "@/components/wall/wall";
import { CursorPoster } from "@/components/work/cursor-poster";

export const metadata: Metadata = {
  title: "NextStep: rehabilitation app case study",
  description:
    "Designing core screens for a rehabilitation app that helps outpatients stay on track with recovery after discharge. 1st place, BCU Innovation Fest 2025.",
  openGraph: {
    type: "article",
    siteName: "Dilip Rapaka",
    url: "/work/nextstep",
    title: "NextStep by Dilip Rapaka",
    description: "A rehabilitation app that helps outpatients keep up with recovery once they’re home. 1st place, BCU Innovation Fest 2025.",
  },
};

const NEXT_TIME = [
  { change: "Test with patients sooner.", why: "Only two of our ten testers were patients. Students caught layout problems, but not whether the app works for someone recovering." },
  { change: "Design joining a group properly.", why: "It confused people in our first test, and we never gave it a proper fix." },
  { change: "Build the clinician’s view.", why: "Who is on plan, who has gone quiet, and who needs a call. That is what would make NextStep useful to the NHS, not just to patients." },
];

export default function NextStepCaseStudy() {
  return (
    <>
      <Wall />
      <Nav />
      <div className="relative">
        <div aria-hidden className="plaster absolute inset-0 -z-10" />
        <main id="main">
          <NextStepOpening />
          <Near><NextStepResearch /></Near>
          <Near><NextStepHome /></Near>
          <Near><NextStepExercises /></Near>
          <Near><NextStepStyle /></Near>
          <Near><NextStepCommunity /></Near>
          <Near><NextStepTesting /></Near>
          <Near>
            <section id="next-time" data-hour="2.8" className="gutter py-16 lg:py-20">
              <Finding>Next time, more patients</Finding>
              <ul className="mt-8 grid max-w-[33em] gap-6 text-[clamp(1.375rem,1.95vw,2rem)] leading-[1.32] tracking-[-0.015em] text-ink lg:mt-10 lg:gap-8">
                {NEXT_TIME.map(({ change, why }) => (
                  <li key={change} className="text-pretty"><b>{change}</b> {why}</li>
                ))}
              </ul>
            </section>
          </Near>
          <Near>
            <section id="next" data-hour="3" className="overflow-x-clip gutter py-16 lg:py-20">
              <Finding>Next project</Finding>
              <ul className="mt-8 lg:mt-10"><CursorPoster /></ul>
            </section>
          </Near>
        </main>
        <Near><Contact /></Near>
      </div>
    </>
  );
}

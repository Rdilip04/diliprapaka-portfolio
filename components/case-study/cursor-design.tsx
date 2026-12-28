import Image from "next/image";
import { Enlarge } from "./enlarge";
import { Sheet } from "./sheet";
import { Finding, Lead, Prose } from "./words";

const KEPT = "A quick preview first, with the full build behind it";
// All sixteen, in the order they came.
const IDEAS = [
  "A guided tour",
  "A “designer view” with no developer panels",
  "A pulsing hint on the pen icon",
  "Plain-English hovers on words like “Vite”",
  "A welcome video",
  "Cursor picks the technology itself",
  "Design Mode opens on its own",
  "Mark up the Figma picture while it builds",
  "Pour your design into a starter page",
  "Ask for GitHub after the first edit",
  KEPT,
  "Open on the finished page",
  "Say what will change before building",
  "A card of what was set up",
  "No chat in the first session",
  "A sandbox until you press “keep”",
];

const STEPS = [
  { src: "step-attach", title: "Attach your design.", detail: "Cursor picks the setup, so nobody asks you about code.", alt: "Cursor’s prompt box with a Figma frame attached, and no setup questions" },
  { src: "step-building", title: "See what’s happening.", detail: "The chat talks about your design, the preview and the full build.", alt: "Three steps in the chat: your design is added, the preview is building, the full build is next" },
  { src: "step-button", title: "Press a button with a name.", detail: "The page opens by itself, and the pen icon now says “Edit in Design Mode”.", alt: "The same toolbar as before, now with a button labelled Edit in Design Mode" },
  { src: "step-select", title: "Say what to change.", detail: "The first suggestion is the size from your own Figma frame.", alt: "A selected heading with a box under it: Describe the change. The first suggestion reads Figma size, 40px" },
];

export function CursorIdeas() {
  return (
    <section id="ideas" data-hour="1.5" className="scroll-mt-4 gutter py-16 lg:py-20">
      <Finding>Fifteen ideas I dropped</Finding>
      <Lead className="mt-6 lg:mt-8">Four of my first five only explained the steps that were already there. None of them took a step away.</Lead>
      <ul className="mt-10 max-w-[82rem] text-[clamp(1.375rem,2.5vw,2.75rem)] leading-[1.42] tracking-[-0.02em] text-ink lg:mt-12">
        {IDEAS.map((idea) => (
          <li key={idea} className="inline">
            {idea === KEPT ? (
              <b className="box-decoration-clone bg-[#ffd466] px-[0.3em] py-[0.08em] text-[#14181f]"><span className="sr-only">The one I kept: </span>{idea}</b>
            ) : (
              <s className="decoration-cobalt decoration-[0.09em]">{idea}</s>
            )}
            <span aria-hidden className="inline-block w-[0.9em]" />{" "}
          </li>
        ))}
      </ul>
      <div className="mt-10 grid gap-x-16 gap-y-6 lg:mt-12 lg:grid-cols-2">
        <Prose>
          The one I kept puts your own design on screen early, while the full build runs behind it. That helps with both problems: the wait and the hidden editor. One dropped idea lives on inside it: Cursor picks the technology itself.
        </Prose>
        <Prose>
          Opening on the finished page sounded close, but you’d still sit through the whole build first. One question I couldn’t answer: what a second build would cost someone on a free plan.
        </Prose>
      </div>
    </section>
  );
}

export function CursorDesign() {
  return (
    <section id="design" data-hour="1.8" className="scroll-mt-4 gutter py-16 lg:py-20">
      <Finding>Your page comes first</Finding>
      <Lead className="mt-6 lg:mt-8">Today it takes eight steps to make a first edit. Mine takes five, and one of those happens by itself.</Lead>
      <div className="mt-10 lg:mt-12">
        <Sheet
          tear={1}
          wear="a"
          ink="bg-[#ffd466]"
          dots="bg-[#ffb021] mask-[url(/wall/dots-side.webp)]"
          className="px-[7cqw] py-[14cqw] text-[#14181f] sm:px-[4.5cqw] sm:py-[5.5cqw]"
        >
          <ol className="grid gap-x-[4cqw] gap-y-10 sm:grid-cols-2 sm:gap-y-[3.6cqw]">
            {STEPS.map(({ src, title, detail, alt }) => (
              <li key={src}>
                <Enlarge src={`/cursor/${src}.webp`} alt={alt} width={980} height={460} corners="rounded-lg" className="w-full shadow-[-0.8cqw_0.9cqw_0_#2521b0]">
                  <Image src={`/cursor/${src}.webp`} alt={alt} width={980} height={460} sizes="(min-width: 640px) 44vw, 84vw" className="aspect-[980/460] w-full object-cover" />
                </Enlarge>
                <p className="mt-5 max-w-[26em] text-pretty text-lg leading-snug lg:mt-6 lg:text-xl lg:leading-snug"><b>{title}</b> {detail}</p>
              </li>
            ))}
          </ol>
        </Sheet>
      </div>
      <div className="mt-10 grid gap-x-16 gap-y-6 lg:mt-14 lg:grid-cols-2">
        <Prose>
          I used words designers already use. “Your design”, not “the spec”. “Your page”, not “localhost”. “Preview”, not “scaffold”.
        </Prose>
        <Prose>
          I said no to a tooltip on the pen icon, because that only patches the problem. Developers can still pick their own technology, behind “Choose setup myself”.
        </Prose>
      </div>
    </section>
  );
}

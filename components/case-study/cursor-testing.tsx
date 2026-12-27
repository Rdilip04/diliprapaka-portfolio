import { Sheet } from "./sheet";
import { TwoFixes } from "./two-fixes";
import { Finding, Lead, Prose } from "./words";

const BREAKS = [
  { found: "The usage limit stopped the build, and waiting edits never went through.", changed: "Now it says “Your 2 edits are saved”, and adds them when the limit resets." },
  { found: "A second edit silently replaced the first.", changed: "Now both wait, and go through in order." },
  { found: "Pressing Enter on an empty box sent a change nobody wrote.", changed: "Now nothing is sent." },
  { found: "The outlines on a light page were too faint, as low as 1.73:1.", changed: "A dark inner line takes them to about 17:1." },
];

const TESTERS = [
  { name: "Yogesh", said: "“It changed straight away.”", did: "It hadn’t. Both of Yogesh’s changes were still waiting. Yogesh also clicked the page four times with Design Mode off." },
  { name: "Vishwa", said: "“I was just waiting for the change.”", did: "Vishwa was the only one to use Design Mode, 18 seconds into the task." },
  { name: "Ben", said: "“I couldn’t see any loading indicators.”", did: "Ben typed both changes in one message. My prototype only made one of them. That was my bug." },
];

const tool = "font-semibold underline decoration-cobalt decoration-[3px] underline-offset-[0.25em] transition-[text-decoration-thickness] duration-200 hover:decoration-[5px]";

export function CursorBreaks() {
  return (
    <section id="breaking" data-hour="2" className="scroll-mt-4 gutter grid gap-x-16 gap-y-10 py-20 lg:grid-cols-[7fr_5fr] lg:items-center lg:py-28">
      <div>
        <Finding>I found twelve breaks</Finding>
        <Lead className="mt-6 lg:mt-8">Before anyone tested it, I tried to break my own prototype. I’d only guessed three of the twelve.</Lead>
        <Prose className="mt-6">My guesses were all about words and buttons. I missed every problem to do with waiting.</Prose>
      </div>
      <dl className="grid gap-6 text-lg leading-snug text-ink lg:text-xl lg:leading-snug">
        {BREAKS.map(({ found, changed }) => (
          <div key={found} className="max-w-[31em]">
            <dt className="text-pretty font-semibold">{found}</dt>
            <dd className="mt-1 text-pretty">{changed}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function CursorTesting() {
  return (
    <section id="testing" data-hour="2.3" className="scroll-mt-4 gutter py-16 lg:py-20">
      <Finding>All three misread the wait</Finding>
      <Lead className="mt-6 lg:mt-8">
        Three designers did the test alone, on a page that logged their clicks. The task was to make a heading bigger and a button black.
      </Lead>
      <div className="mt-10 lg:mt-12">
        <Sheet
          tear={4}
          wear="a"
          ink="bg-[#a9b9f4]"
          dots="bg-[#fff0c4] mask-[url(/wall/dots-sun.webp)]"
          className="grid gap-y-12 px-[8cqw] py-[14cqw] text-[#14181f] sm:gap-y-[4cqw] sm:px-[5cqw] sm:py-[6cqw]"
        >
          {TESTERS.map(({ name, said, did }) => (
            <figure key={name} className="grid gap-x-[5cqw] gap-y-4 sm:grid-cols-[50cqw_1fr] sm:items-center">
              <blockquote className="text-balance font-poster text-[9.5cqw] font-bold leading-[0.98] tracking-[-0.025em] text-[#2521b0] sm:text-[4.4cqw]">{said}</blockquote>
              <figcaption className="max-w-[26em] text-pretty text-lg leading-snug lg:text-xl lg:leading-snug">{did}</figcaption>
            </figure>
          ))}
        </Sheet>
      </div>
      <div className="mt-10 grid gap-x-16 gap-y-6 lg:mt-14 lg:grid-cols-2 lg:gap-y-8">
        <Prose>
          They still rated the task 6 or 7 out of 7 for ease. That taught me to trust what people do over what they say.
        </Prose>
        <Prose>
          I’d built everything around Design Mode, and only one of them used it. “I saw it but never explored it,” Ben told me. “I prefer typing changes.”
        </Prose>
        <Prose>
          They weren’t quite my user. All three had built pages with AI tools before.
        </Prose>
        <Prose>
          My first try at testing failed too. People didn’t know they had to add their design, so I rewrote every task with steps and a “You’re done when” line.
        </Prose>
      </div>
    </section>
  );
}

export function CursorFix() {
  return (
    <section id="changed" data-hour="2.6" className="scroll-mt-4 gutter py-16 lg:py-20">
      <Finding>So I removed the wait</Finding>
      <Lead className="mt-6 lg:mt-8">
        My first fix explained the wait. Then I looked at{" "}
        <a href="https://v0.app/docs/design-mode" target="_blank" rel="noopener noreferrer" className={tool}>v0<span className="sr-only"> (opens in a new tab)</span></a>{" "}
        and{" "}
        <a href="https://figma.com/blog/properties-panel-and-annotations-now-in-figma-make" target="_blank" rel="noopener noreferrer" className={tool}>Figma Make<span className="sr-only"> (opens in a new tab)</span></a>.
        They don’t explain it. They show you the change before it’s saved.
      </Lead>
      <div className="mt-10 lg:mt-12">
        <TwoFixes />
      </div>
      <div className="mt-12 grid gap-x-16 gap-y-6 lg:mt-14 lg:grid-cols-2">
        <Prose>
          Yogesh kept clicking the page itself. So now, clicking any part of it asks “Change this?” and offers Design Mode.
        </Prose>
        <Prose>
          And if the full build stops, your changes stay on the page as a preview, with a button to try again.
        </Prose>
      </div>
    </section>
  );
}

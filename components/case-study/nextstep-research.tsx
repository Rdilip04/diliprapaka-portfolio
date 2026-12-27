import { Sheet } from "./sheet";
import { Finding, Lead } from "./words";

const PROBLEMS = [
  { title: "Instructions get lost", detail: "Paper goes missing, and spoken advice is forgotten within days.", answer: "The home screen shows today’s plan." },
  { title: "Motivation drops", detail: "At home, people don’t know what they should be doing each day.", answer: "Exercises gives each day a short list to finish." },
  { title: "Recovery is lonely", detail: "There’s little support from others, and the care team is hard to reach.", answer: "Community connects people going through the same thing." },
  {
    title: "Clinicians lose sight",
    detail: "Once someone goes home, nobody knows if the exercises are happening.",
    answer: "Not answered here. It needs its own view for clinicians, which was out of scope.",
  },
];

/** The four findings, on the same yellow poster that "I ask people" opens on the homepage. */
export function NextStepResearch() {
  return (
    <section id="research" data-hour="1.2" className="scroll-mt-4 gutter py-16 lg:py-20">
      <Finding>Paper plans go missing</Finding>
      <Lead className="mt-6 lg:mt-8">
        Recovery instructions arrive on paper, and then people are home alone with them. We surveyed patients, interviewed professionals and read NHS guidance. Four problems kept coming up.
      </Lead>
      <div className="mt-10 lg:mt-12">
        <Sheet
          tear={1}
          wear="a"
          ink="bg-[#ffd466]"
          dots="bg-[#ffb021] mask-[url(/wall/dots-side.webp)]"
          className="grid gap-x-[6cqw] gap-y-12 px-[8cqw] py-[14cqw] sm:grid-cols-2 sm:gap-y-[4.5cqw] sm:px-[5cqw] sm:py-[5.5cqw]"
        >
          {PROBLEMS.map(({ title, detail, answer }) => (
            <div key={title} className="text-[#14181f]">
              <h3 className="font-poster text-[10.5cqw] font-bold leading-[0.92] tracking-[-0.025em] text-[#2521b0] sm:text-[4.6cqw]">{title}</h3>
              <p className="mt-4 max-w-[26em] text-pretty text-lg leading-snug lg:text-xl lg:leading-snug">{detail}</p>
              <p className="mt-3 max-w-[26em] text-pretty text-lg font-semibold leading-snug lg:text-xl lg:leading-snug">{answer}</p>
            </div>
          ))}
        </Sheet>
      </div>
    </section>
  );
}

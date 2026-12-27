import { SusStrip } from "@/components/practice/sus-strip";
import { Compare } from "./compare";
import { Sheet } from "./sheet";
import { Finding, Lead, Prose } from "./words";

const CHANGES = [
  { found: "The colours looked dull.", changed: "We moved to a stronger blue." },
  { found: "The menu didn’t show which tab was open.", changed: "We redrew the icons and made the open tab clear." },
  { found: "It was hard to find how to contact a doctor.", changed: "A call button now sits at the top of the home screen." },
  {
    found: "They weren’t sure what the app was for.",
    changed: "We never fixed this directly. It was clearer in the second test, but it still needs a proper first-run screen.",
  },
];

export function NextStepTesting() {
  return (
    <section id="testing" data-hour="2.6" className="scroll-mt-4 gutter py-16 lg:py-20">
      <Finding>The plus sign failed twice</Finding>
      <Lead className="mt-6 lg:mt-8">
        Students didn’t understand the “+” for booking an appointment. It was still unclear to some people in the second test. Now it says “Book Appointment”.
      </Lead>

      <div className="mt-12 grid gap-x-16 gap-y-10 lg:mt-14 lg:grid-cols-[5fr_7fr] lg:items-center">
        <div className="mx-auto w-full max-w-[27rem] lg:mx-0">
          <Compare
            before={{ src: "/nextstep/colours-before.webp", alt: "The home screen before testing, in muted teal", name: "Before testing" }}
            after={{ src: "/nextstep/colours-after.webp", alt: "The home screen after testing, in brighter blue with a call button at the top", name: "After" }}
            label="Show more of the screen before testing, or after it"
            shape="aspect-[770/962] rounded-[2.5%/2%]"
            sizes="(min-width: 1024px) 27rem, 90vw"
          />
        </div>
        <div>
          <h3 className="text-2xl font-bold leading-tight tracking-[-0.02em] text-ink lg:text-4xl">First test: five students</h3>
          <Prose className="mt-4">We couldn’t reach patients yet, so we asked students on campus. This is what else they struggled with, and what we did.</Prose>
          <dl className="mt-8 grid gap-6 text-lg leading-snug text-ink lg:text-xl lg:leading-snug">
            {CHANGES.map(({ found, changed }) => (
              <div key={found} className="max-w-[31em]">
                <dt className="font-semibold">{found}</dt>
                <dd className="mt-1 text-pretty">{changed}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mt-16 lg:mt-20">
        <Sheet
          tear={4}
          wear="a"
          ink="bg-[#a9b9f4]"
          dots="bg-[#fff0c4] mask-[url(/wall/dots-sun.webp)]"
          className="grid gap-x-[6cqw] gap-y-10 px-[8cqw] py-[12cqw] text-[#14181f] sm:grid-cols-[42cqw_1fr] sm:items-center sm:px-[5cqw] sm:py-[6cqw]"
        >
          <div className="@container">
            <SusStrip />
          </div>
          <div className="text-lg leading-[1.5] lg:text-xl lg:leading-[1.5]">
            <h3 className="text-balance text-2xl font-bold leading-tight tracking-[-0.02em] lg:text-4xl">Second test: two patients, three clinicians</h3>
            <p className="mt-5 text-pretty">They used the prototype remotely and thought aloud. The box for confirming an appointment was too small, so we made it bigger. Their scores were 65, 77.5, 90, 95 and 95.</p>
            <p className="mt-4 text-pretty">
              Three of the five were clinicians, so the average leans towards them, not the patients the app is for. And one person scored it 65, below the benchmark. I have no notes that explain why.
            </p>
            <p className="mt-4 font-semibold">It’s encouraging, not conclusive.</p>
          </div>
        </Sheet>
      </div>
    </section>
  );
}

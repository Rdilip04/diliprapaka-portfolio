import { Film } from "@/components/quietly/film";
import { Compare } from "./compare";
import { Evening } from "./quietly-evening";
import { Sheet } from "./sheet";
import { Finding, Lead, Prose } from "./words";

const OTHERS = [
  { app: "Apple’s Wind Down", cost: "Nothing happens. But there’s no reward for a good night either." },
  { app: "Hush", cost: "It locks your apps, and a creature hatches if you sleep on time. Miss a night and its egg goes cold. Miss more and you lose a pet." },
  { app: "Quietly", cost: "Nothing new grows, and nothing is lost." },
];

export function QuietlyFilm() {
  return (
    <section id="film" data-hour="1.3" className="scroll-mt-4 gutter py-16 lg:py-20">
      <Finding>Meet Nori</Finding>
      <Lead className="mt-6 lg:mt-8">Nori lives on a small island in the app, called the grove. Put your phone down at bedtime, and the grove has grown by morning.</Lead>
      <div className="mt-10 max-w-[min(100%,130svh)] lg:mt-12">
        <Film />
      </div>
    </section>
  );
}

export function QuietlyProblem() {
  return (
    <section id="problem" data-hour="1.5" className="scroll-mt-4 gutter grid gap-x-16 gap-y-12 py-20 lg:grid-cols-[7fr_5fr] lg:items-center lg:py-28">
      <div>
        <Finding>The next video pays now</Finding>
        <Lead className="mt-6 lg:mt-8">It’s 12:40 am and your alarm is set for 7. Sleep will pay you back, but slowly, over weeks.</Lead>
        <Prose className="mt-6">
          Quietly is for someone who means to be asleep by 11 and, three nights a week, is still scrolling. I haven’t interviewed anyone yet, so that person is my best guess.
        </Prose>
      </div>
      <div className="max-w-[31em] text-lg leading-snug text-ink lg:text-xl lg:leading-snug">
        <p>I compared what a late night costs you in the closest apps, on 22 October 2026.</p>
        <dl className="mt-8 grid gap-6">
          {OTHERS.map(({ app, cost }) => (
            <div key={app}>
              <dt className="font-semibold">{app}</dt>
              <dd className="mt-1 text-pretty">{cost}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function QuietlyEvening() {
  return (
    <section id="evening" data-hour="1.8" className="scroll-mt-4 gutter py-16 lg:py-20">
      <Sheet
        tear={1}
        wear="a"
        ink="bg-[#ffd466]"
        dots="bg-[#ffb021] mask-[url(/wall/dots-side.webp)]"
        className="grid gap-x-[5cqw] gap-y-[8cqw] px-[8cqw] py-[14cqw] text-[#14181f] sm:grid-cols-[29cqw_1fr] sm:px-[5cqw] sm:py-[6cqw]"
      >
        <Evening>
          <h2 className="-ml-[0.03em] font-poster text-[17cqw] font-bold leading-[0.88] tracking-[-0.025em] text-[#2521b0] sm:text-[8.4cqw]">
            Decide at 10:30, not 12:40
          </h2>
          <p className="mt-[5cqw] text-pretty text-xl leading-snug sm:mt-[2.4cqw] sm:text-[max(1.125rem,1.75cqw)]">
            At 12:40 am, the video wins. So Quietly doesn’t try to win then. It asks you at bedtime, when stopping is easier.
          </p>
        </Evening>
      </Sheet>
    </section>
  );
}

export function QuietlyStorm() {
  return (
    <section id="storm" data-hour="2" className="scroll-mt-4 gutter py-16 lg:py-20">
      <Finding>I punished late nights</Finding>
      <Lead className="mt-6 lg:mt-8">
        My rule was that a late night means you gain nothing, never that you lose something. Then I made it rain on you.
      </Lead>
      <div className="mt-10 grid gap-x-[7%] gap-y-10 sm:grid-cols-[minmax(0,20rem)_1fr] sm:items-center lg:mt-12">
        <Compare
          before={{ src: "/quietly/before/the-morning-after-a-storm.webp", alt: "Before: a grey morning. “The rain stopped before dawn. Today starts fresh.”", name: "Before" }}
          after={{ src: "/quietly/screens/the-morning-after-a-late-night.webp", alt: "After: a bright morning on the same island. “A late night. The grove kept everything it had.”", name: "After" }}
          label="Show more of the morning before the change, or after it"
          shape="aspect-[780/1688] rounded-[13%/6%]"
          sizes="(min-width: 640px) 20rem, 90vw"
          start={97}
        />
        <div className="grid gap-6 lg:gap-8">
          <Prose>
            Stay up late, and it rained all night while Nori hid. At 1 am, that feels like being told off. Claude pointed out that the app was breaking my own rule, and I agreed.
          </Prose>
          <Prose>
            Now there’s no rain. Nori stays asleep, nothing new grows, and in the morning the grove is just as you left it.
          </Prose>
          <Prose>
            I also said no to the grove wilting, and to Nori waiting up for you. That’s guilt with a cute face.
          </Prose>
          <Prose>
            It has a cost. Nothing stops you at 12:40 am, so the reminder at bedtime has to work.
          </Prose>
        </div>
      </div>
    </section>
  );
}

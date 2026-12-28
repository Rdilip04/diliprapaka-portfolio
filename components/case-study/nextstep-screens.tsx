import Image from "next/image";
import { Enlarge } from "./enlarge";
import { HomeStages } from "./home-stages";
import { Phone } from "./phone";
import { Sheet } from "./sheet";
import { Finding, Lead, Prose } from "./words";

const EXERCISES = [
  { screen: "exercise-list", alt: "The exercise list, with none of today’s three exercises done", place: "left-[4%] top-[41cqw] sm:left-[46cqw] sm:top-[9cqw]" },
  { screen: "exercise-detail", alt: "One exercise on its own: a video, a 20-second timer, and Restart and Next buttons", place: "left-[31%] top-[49cqw] sm:left-[62cqw] sm:top-[4cqw]" },
  { screen: "exercise-complete", alt: "The same list with all three exercises ticked off", place: "left-[58%] top-[41cqw] sm:left-[78cqw] sm:top-[9cqw]" },
];

const GUIDE = [
  { src: "/nextstep/guide-icons.webp", alt: "NextStep’s icons: outlined for the menu, filled for controls, and coloured for each kind of exercise and group", width: 1300, height: 1096, place: "row-span-2" },
  { src: "/nextstep/guide-blues.webp", alt: "NextStep’s blues, from pale to navy, above its greys", width: 1500, height: 455, place: "" },
  { src: "/nextstep/guide-corners.webp", alt: "The four corner sizes used on every card and button", width: 1400, height: 581, place: "" },
];

export function NextStepHome() {
  return (
    <section id="screens" data-hour="1.4" className="scroll-mt-4 overflow-x-clip gutter py-16 lg:py-20">
      <Finding>What do I do today?</Finding>
      <Lead className="mt-6 lg:mt-8">That’s the one question the home screen has to answer.</Lead>
      <div className="mt-10 lg:mt-12">
        <HomeStages />
      </div>
      <div className="mt-10 grid gap-x-16 gap-y-6 lg:mt-12 lg:grid-cols-2">
        <Prose>
          My wireframe shouted about a 5-day streak. But someone recovering at home doesn’t need a score first. They need to know what to do next.
        </Prose>
        <Prose>
          So the streak became a small ring. Today’s three exercises and one Start button take up the middle of the screen, with the next appointment just above.
        </Prose>
      </div>
    </section>
  );
}

export function NextStepExercises() {
  return (
    <section id="exercises" data-hour="1.7" className="gutter py-16 lg:py-20">
      <Sheet tear={2} wear="b" ink="bg-[#3a36f0]" dots="bg-[#14106e] mask-[url(/wall/dots-fall.webp)]" className="aspect-[0.73] sm:aspect-[1.9]">
        <h2 className="absolute left-[7cqw] top-[8cqw] font-poster text-[14.5cqw] font-bold leading-[0.88] tracking-[-0.03em] text-[#f4f3ee] sm:left-[4.5cqw] sm:top-[6cqw] sm:text-[10.4cqw]">
          One
          <br className="max-sm:hidden" /> exercise
          <br /> at a time
        </h2>
        {EXERCISES.map(({ screen, alt, place }) => (
          <Phone
            key={screen}
            screen={screen}
            alt={alt}
            sizes="(min-width: 640px) 20vw, 40vw"
            className={`absolute! w-[38cqw] shadow-[-1.4cqw_1.6cqw_0_#ffd466] sm:w-[18.5cqw] sm:shadow-[-0.7cqw_0.8cqw_0_#ffd466] ${place}`}
          />
        ))}
      </Sheet>
      <div className="mt-10 grid gap-x-16 gap-y-6 lg:mt-14 lg:grid-cols-2">
        <Prose>
          Each exercise fills the screen: a video, a timer, and two buttons, Restart and Next. It asks for one thing at a time, because the person using it may be tired or sore.
        </Prose>
        <Prose>
          I considered swiping through cards, like Tinder. But it lost the feeling of a proper session. A list you tick off, in order, keeps it.
        </Prose>
      </div>
    </section>
  );
}

export function NextStepStyle() {
  return (
    <section id="style" data-hour="2" className="gutter py-16 lg:py-20">
      <Finding>Familiar on purpose</Finding>
      <Lead className="mt-6 lg:mt-8">
        Many people using this would be older, or living with the effects of a stroke. So I followed Apple’s iPhone guidelines, and the app works like the rest of their phone.
      </Lead>
      <div className="mt-10 grid max-w-[62rem] gap-4 sm:grid-cols-[0.92fr_1fr] sm:gap-6 lg:mt-12">
        {GUIDE.map(({ src, alt, width, height, place }) => (
          <Enlarge key={src} src={src} alt={alt} width={width} height={height} className={`hung h-full w-full ${place}`}>
            <Image src={src} alt={alt} width={width} height={height} sizes="(min-width: 640px) 31rem, 100vw" className="h-full w-full object-cover" />
          </Enlarge>
        ))}
      </div>
    </section>
  );
}

export function NextStepCommunity() {
  return (
    <section id="community" data-hour="2.3" className="gutter grid gap-x-16 gap-y-12 py-20 lg:grid-cols-[7fr_5fr] lg:items-center lg:py-28">
      <div>
        <Finding>Joining takes trust</Finding>
        <Lead className="mt-6 lg:mt-8">Joining a health community needs more trust-building than a standard social app.</Lead>
        <Prose className="mt-6">
          So you can read what a group is about, and its rules, before you join. That alone wasn’t enough: joining still confused people when we tested it.
        </Prose>
        <Prose className="mt-5">
          My topics were too broad as well. “Heart Health” could be anyone. “Hand mobility recovery” or “Managing fatigue” would bring together people with something real in common. It’s one of the first things I’d redesign.
        </Prose>
      </div>
      <div className="relative mx-auto aspect-[1.05] w-full max-w-[36rem]">
        <Phone screen="community-browse" alt="The community home, with broad topics such as Mental Wellness and Heart Health" sizes="(min-width: 1024px) 20vw, 45vw" className="hung absolute! left-0 top-[8%] w-[44%] -rotate-3" />
        <Phone screen="community-detail" alt="A group’s page, showing what it is about and its guidelines above the Join Group button" sizes="(min-width: 1024px) 22vw, 48vw" className="hung absolute! right-0 top-0 w-[49%] rotate-2" />
      </div>
    </section>
  );
}

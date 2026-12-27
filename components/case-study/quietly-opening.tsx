import Image from "next/image";
import { PROJECTS } from "@/lib/projects";
import { Opening, type Fact } from "./opening";

const FACTS: readonly Fact[] = [
  { term: "Found", detail: "My app punished late nights", loud: true },
  {
    term: "Changed",
    detail: "Now nothing is taken away",
    note: "Nobody has used it yet, so this is a bet, not a result.",
    loud: true,
  },
  { term: "My part", detail: "The idea, the rules, and the interaction and visual design. Claude built the screens from my rules" },
  { term: "Project", detail: "A concept I set myself, October 2026" },
];

export function QuietlyOpening() {
  return (
    <Opening
      project={PROJECTS[2]}
      action={{ label: "Watch the film", href: "#film" }}
      ink="bg-[#a9b9f4]"
      dots="bg-[#fff0c4] mask-[url(/wall/dots-sun.webp)]"
      facts={FACTS}
      words={
        <p className="-ml-[0.03em] font-poster text-[20cqw] font-bold leading-[0.88]! tracking-[-0.025em] text-[#2521b0] sm:text-[length:min(14cqw,17svh)]">
          A late
          <br /> night costs
          <br /> nothing
        </p>
      }
      picture={
        <div className="anim-phone absolute right-0 top-[calc(5rem+63cqw)] aspect-[780/1688] w-[58cqw] overflow-hidden rounded-[13%/6%] bg-[#dfe9df] shadow-[-2.4cqw_2.6cqw_0_#2521b0] sm:right-[3cqw] sm:top-[6.5rem] sm:w-[30cqw] sm:shadow-[-1.2cqw_1.4cqw_0_#2521b0] lg:w-[min(27cqw,41svh)]">
          <Image
            src="/quietly/screens/the-morning-after-a-late-night.webp"
            alt="Quietly the next morning: “A late night. The grove kept everything it had.” Nori, a small creature, is awake on a green island"
            fill
            loading="eager"
            sizes="(min-width: 640px) 30vw, 58vw"
            className="object-cover"
          />
        </div>
      }
    />
  );
}

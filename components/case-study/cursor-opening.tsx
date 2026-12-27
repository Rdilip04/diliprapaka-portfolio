import Image from "next/image";
import { PROJECTS } from "@/lib/projects";
import { Opening, type Fact } from "./opening";

const PROTOTYPE_URL = "https://claude.ai/artifact/Ha12K27VmMY7oWtW1TW565";

const FACTS: readonly Fact[] = [
  { term: "Found", detail: "All three testers misread the wait", loud: true },
  {
    term: "Changed",
    detail: "Edits now show straight away",
    note: "Three people tested an earlier version. This one hasn’t been tested yet.",
    loud: true,
  },
  { term: "My part", detail: "Everything: research, design, prototype and testing" },
  { term: "Project", detail: "A concept, not affiliated with Cursor. A course project, 3 weeks" },
];

export function CursorOpening() {
  return (
    <Opening
      project={PROJECTS[1]}
      action={{ label: "Try the prototype", href: PROTOTYPE_URL }}
      ink="bg-[#ffd466]"
      dots="bg-[#ffb021] mask-[url(/wall/dots-side.webp)]"
      facts={FACTS}
      words={
        <p className="-ml-[0.03em] font-poster text-[18cqw] font-bold leading-[0.88]! tracking-[-0.025em] text-[#2521b0] sm:text-[length:min(12cqw,17svh)]">
          The wait
          <br /> was the
          <br /> problem
        </p>
      }
      picture={
        <div className="anim-phone absolute right-0 top-[calc(5rem+56cqw)] aspect-[1.15] w-[86cqw] overflow-hidden rounded-[1.6cqw] bg-[#181818] shadow-[-2.4cqw_2.6cqw_0_#2521b0] sm:top-[6.5rem] sm:aspect-[2160/1290] sm:w-[min(52cqw,78svh)] sm:rounded-[0.8cqw] sm:shadow-[-1.2cqw_1.4cqw_0_#2521b0]">
          <Image
            src="/cursor/screen-not-saved.webp"
            alt="The final design: two changes show on the page straight away, tagged “Preview, not saved”, while the full build finishes"
            fill
            loading="eager"
            sizes="(min-width: 640px) 52vw, 130vw"
            className="object-cover object-right"
          />
        </div>
      }
    />
  );
}

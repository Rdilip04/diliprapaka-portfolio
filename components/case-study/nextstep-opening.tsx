import Image from "next/image";
import { PROJECTS } from "@/lib/projects";
import { Opening, type Fact } from "./opening";

const PROTOTYPE_URL =
  "https://www.figma.com/proto/fgdAXF0fe4dQUbxoS5VI9f/NextStep--Grp-B3-?node-id=739-47057&starting-point-node-id=739%3A47057&scaling=scale-down&content-scaling=fixed";

const FACTS: readonly Fact[] = [
  { term: "Award", detail: "BCU Innovation Fest 2025", loud: true },
  { term: "Usability", detail: "84.5, against a benchmark of 68", note: "Scored by two patients and three clinicians", loud: true },
  { term: "My part", detail: "Home, Exercises and Community, plus the style guide" },
  { term: "Team", detail: "Ben designed booking. Max and Rafianna led onboarding and the wider components." },
  { term: "Project", detail: "University concept, 12 weeks" },
];

export function NextStepOpening() {
  return (
    <Opening
      project={PROJECTS[0]}
      action={{ label: "Try the prototype", href: PROTOTYPE_URL }}
      ink="bg-[#3a36f0]"
      dots="bg-[#14106e] mask-[url(/wall/dots-fall.webp)]"
      facts={FACTS}
      words={
        <p className="-ml-[0.03em] font-poster text-[34cqw] font-bold leading-[0.75]! text-[#f4f3ee] sm:text-[length:min(30cqw,31svh)]">
          1st{" "}
          <br />
          place
        </p>
      }
      picture={
        <div className="anim-phone absolute right-0 top-[calc(5rem+63cqw)] aspect-[830/1686] w-[58cqw] overflow-hidden rounded-[13%/6.4%] bg-white shadow-[-2.4cqw_2.6cqw_0_#ffd466] sm:right-[3cqw] sm:top-[6.5rem] sm:w-[33cqw] lg:w-[min(28cqw,42svh)] sm:shadow-[-1.2cqw_1.4cqw_0_#ffd466]">
          <Image src="/nextstep/home-4-hifi.webp" alt="The NextStep home screen, with today’s rehab plan" fill loading="eager" sizes="(min-width: 640px) 28vw, 58vw" className="object-cover" />
        </div>
      }
    />
  );
}

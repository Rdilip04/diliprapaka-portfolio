import Image from "next/image";
import type { Step } from "./story";
import { SusStrip } from "./sus-strip";

const SCREENS = ["home-1-sketch", "home-2-lofi", "home-3-midfi", "home-4-hifi"];
const FAN = ["-rotate-[5deg] translate-y-[2cqw]", "-ml-[7cqw] -rotate-2", "-ml-[7cqw] rotate-[1.5deg]", "-ml-[7cqw] rotate-[4deg] translate-y-[1.5cqw]"];

export const STEPS: readonly Step[] = [
  {
    id: "ask",
    ink: "bg-[#ffd466]",
    dots: "bg-[#ffb021] mask-[url(/wall/dots-side.webp)]",
    lettering: "text-[#2521b0]",
    tear: { wide: "wide1", tall: "tall1", wear: "wide-a" },
    body: "For NextStep, I helped design a survey for patients, and we interviewed professionals too. The same four problems kept coming up.",
    link: { href: "/work/nextstep#research", label: "See all four" },
    exhibit: (
      <figure className="mx-auto w-[86cqw] rotate-[2.5deg] drop-shadow-[-5px_8px_6px_rgb(27_35_88/0.3)]">
        <div className="torn bg-[#fbfaf6] px-[8cqw] pb-[8cqw] pt-[9cqw] text-[#14181f]" style={{ maskImage: "url(/wall/how/scrap1-sheet.webp)" }}>
          <p className="font-poster text-[15cqw] font-bold italic leading-none">Paper plans go missing.</p>
          <figcaption className="mt-[4cqw] text-[max(0.875rem,2.9cqw)]">One of the four problems behind NextStep</figcaption>
        </div>
      </figure>
    ),
  },
  {
    id: "draw",
    ink: "bg-[#3a36f0]",
    dots: "bg-[#14106e] mask-[url(/wall/dots-fall.webp)]",
    lettering: "text-[#f4f3ee]",
    tear: { wide: "wide2", tall: "tall2", wear: "wide-b" },
    body: "NextStep’s home screen went from pen sketch to final design. I took three core flows from wireframe to finished screens.",
    link: { href: "/work/nextstep#screens", label: "See the screens" },
    exhibit: (
      <div
        role="img"
        aria-label="The NextStep home screen in four stages, from pen sketch to final design"
        className="flex justify-center drop-shadow-[-6px_9px_7px_rgb(8_6_60/0.45)]"
      >
        {SCREENS.map((name, i) => (
          <Image
            key={name}
            src={`/nextstep/${name}.webp`}
            alt=""
            width={830}
            height={1686}
            sizes="(orientation: landscape) 16vw, 28vw"
            className={`h-auto w-[30cqw] rounded-[13%/6.4%] bg-white ${FAN[i]}`}
          />
        ))}
      </div>
    ),
  },
  {
    id: "build",
    ink: "bg-[#f0efe9]",
    dots: "bg-[#c3c9dd] mask-[url(/wall/dots-side.webp)]",
    lettering: "text-[#2521b0]",
    tear: { wide: "wide3", tall: "tall1", wear: "wide-a" },
    body: "I design in Figma, then use Claude Code and Cursor to bring it into the browser. It’s how I made this site and its paper.",
    exhibit: (
      <div className="relative h-[70cqw]">
        <Image
          src="/wall/how/ball-poster.webp"
          alt="One of the crumpled paper balls from my Selected work section"
          width={704}
          height={718}
          sizes="(orientation: landscape) 30vw, 55vw"
          className="absolute -top-[4cqw] right-0 h-auto w-[62cqw]"
        />
        <div className="absolute bottom-0 left-0 w-[76cqw] -rotate-2 drop-shadow-[-5px_8px_6px_rgb(27_35_88/0.35)]">
          <pre
            aria-label="Three lines of the code that lights the paper"
            className="torn bg-[#14181f] p-[6cqw] font-mono text-[2.5cqw] leading-[1.75] tracking-tight text-[#f4f3ee]"
            style={{ maskImage: "url(/wall/how/scrap3-sheet.webp)" }}
          >
            <span className="text-[#ffd466]">{"// Folds shade each other, so a ball\n// needs more light to look the\n// colour of its poster.\n"}</span>
            {"sun.intensity =\n  daylight * (1 + 0.45 * (1 - loose));"}
          </pre>
        </div>
      </div>
    ),
  },
  {
    id: "test",
    ink: "bg-[#a9b9f4]",
    dots: "bg-[#fff0c4] mask-[url(/wall/dots-sun.webp)]",
    lettering: "text-[#2521b0]",
    tear: { wide: "wide4", tall: "tall2", wear: "wide-b" },
    body: "Five people tried NextStep and it beat the benchmark. Five is a small sample, and three were clinicians, not patients, so I say that too.",
    link: { href: "/work/nextstep#testing", label: "Read the results" },
    exhibit: <SusStrip />,
  },
];

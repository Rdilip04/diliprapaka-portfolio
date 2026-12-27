import Image from "next/image";
import Link from "next/link";
import { PROJECTS } from "@/lib/projects";

const PROTOTYPE_URL =
  "https://www.figma.com/proto/fgdAXF0fe4dQUbxoS5VI9f/NextStep--Grp-B3-?node-id=739-47057&starting-point-node-id=739%3A47057&scaling=scale-down&content-scaling=fixed";

const FACTS = [
  { term: "My part", detail: "Home, Exercises and Community, plus the style guide" },
  { term: "Team", detail: "Ben designed booking. Max and Rafianna led onboarding and the wider components." },
  { term: "Project", detail: "University concept, 12 weeks" },
];

const link =
  "inline-flex min-h-11 items-center text-lg font-semibold underline decoration-cobalt decoration-[3px] underline-offset-[0.4em] transition-[text-decoration-thickness] duration-200 hover:decoration-[6px] lg:text-xl";

/**
 * The poster from the homepage, now covering the wall from edge to edge, with
 * the result printed on it. Everything to read sits on the plain wall below.
 */
export function NextStepOpening() {
  const { title, description } = PROJECTS[0];
  return (
    <section id="outcome" data-hour="1" className="text-ink">
      <div className="bill anim-bill @container relative h-[150vw] sm:h-[clamp(30rem,min(65svh,62vw),64rem)]">
        <div className="bill-sheet absolute inset-0 bg-[#f4f3ee]">
          <div className="bill-ink absolute inset-0 overflow-hidden bg-[#3a36f0]">
            <div aria-hidden className="halftone absolute inset-0 bg-[#14106e] mask-[url(/wall/dots-fall.webp)]" />
            <div className="gutter absolute inset-x-0 top-[5rem] sm:top-[12.5%]">
              <p className="-ml-[0.03em] font-poster text-[34cqw] font-bold leading-[0.75]! text-[#f4f3ee] sm:text-[length:min(30cqw,31svh)]">
                1st{" "}
                <br />
                place
              </p>
            </div>
            <div aria-hidden className="absolute inset-0 bg-[url(/wall/how/wide-a-worn.webp)] bg-cover bg-center opacity-55" />
            <div className="gutter absolute inset-x-0 top-0 h-full">
              <div className="relative h-full">
                <div className="anim-phone absolute right-0 top-[calc(5rem+63cqw)] aspect-[830/1686] w-[58cqw] overflow-hidden rounded-[13%/6.4%] bg-white shadow-[-2.4cqw_2.6cqw_0_#ffd466] sm:right-[3cqw] sm:top-[6.5rem] sm:w-[33cqw] lg:w-[min(28cqw,42svh)] sm:shadow-[-1.2cqw_1.4cqw_0_#ffd466]">
                  <Image src="/nextstep/home-4-hifi.webp" alt="The NextStep home screen, with today’s rehab plan" fill loading="eager" sizes="(min-width: 640px) 28vw, 58vw" className="object-cover" />
                </div>
              </div>
            </div>
          </div>
          <div aria-hidden className="absolute inset-0 bg-[url(/wall/how/wide-a-creases.webp)] bg-cover bg-center opacity-70 mix-blend-hard-light" />
        </div>
      </div>

      <div className="gutter grid gap-x-16 gap-y-10 pb-24 pt-8 lg:grid-cols-[7fr_5fr] lg:pb-32 lg:pt-10">
        <div>
          <div className="max-w-[19em] text-pretty text-[clamp(1.75rem,3.1vw,3.5rem)] leading-[1.14] tracking-[-0.025em]">
            <h1 translate="no" className="inline font-bold">{title}</h1><span aria-hidden className="font-bold">.</span> <p className="inline">{description}</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-1 lg:mt-8">
            <a href={PROTOTYPE_URL} target="_blank" rel="noreferrer" className={link}>
              Try the prototype<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <Link href="/#work" className={link}>All work</Link>
          </div>
        </div>
        <dl className="grid grid-cols-[auto_1fr] content-start items-baseline gap-x-6 gap-y-3 text-base leading-snug lg:text-lg lg:leading-snug">
          <dt className="text-ink/80">Award</dt>
          <dd className="text-xl font-semibold leading-snug text-cobalt-ink lg:text-2xl lg:leading-snug">BCU Innovation Fest 2025</dd>
          <dt className="text-ink/80">Usability</dt>
          <dd>
            <span className="text-xl font-semibold leading-snug text-cobalt-ink lg:text-2xl lg:leading-snug">84.5, against a benchmark of 68</span>
            <span className="mt-1 block">Scored by two patients and three clinicians</span>
          </dd>
          {FACTS.map(({ term, detail }) => (
            <div key={term} className="contents">
              <dt className="text-ink/80">{term}</dt>
              <dd className="text-pretty">{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

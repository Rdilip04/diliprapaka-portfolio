import type { ReactNode } from "react";
import Link from "next/link";
import type { Project } from "@/lib/projects";

export interface Fact {
  term: string;
  detail: string;
  note?: string;
  /** The one or two results that should be read first. */
  loud?: boolean;
}

const link =
  "inline-flex min-h-11 items-center text-lg font-semibold underline decoration-cobalt decoration-[3px] underline-offset-[0.4em] transition-[text-decoration-thickness] duration-200 hover:decoration-[6px] lg:text-xl";

/**
 * The project's poster from the homepage, now covering the wall from edge to
 * edge, with the result printed on it. Everything to read sits on the wall below.
 */
export function Opening({
  project, action, ink, dots, words, picture, facts,
}: {
  project: Project;
  /** The main thing to do: a link out to a prototype, or a jump to something on the page. */
  action: { label: string; href: string };
  ink: string;
  dots: string;
  words: ReactNode;
  picture: ReactNode;
  facts: readonly Fact[];
}) {
  return (
    <section id="outcome" data-hour="1" className="text-ink">
      <div className="bill anim-bill @container relative h-[150vw] sm:h-[clamp(30rem,min(65svh,62vw),64rem)]">
        <div className="bill-sheet absolute inset-0 bg-[#f4f3ee]">
          <div className={`bill-ink absolute inset-0 overflow-hidden ${ink}`}>
            <div aria-hidden className={`halftone absolute inset-0 ${dots}`} />
            <div className="gutter absolute inset-x-0 top-[5rem] sm:top-[12.5%]">{words}</div>
            <div aria-hidden className="absolute inset-0 bg-[url(/wall/how/wide-a-worn.webp)] bg-cover bg-center opacity-55" />
            <div className="gutter absolute inset-x-0 top-0 h-full">
              <div className="relative h-full">{picture}</div>
            </div>
          </div>
          <div aria-hidden className="absolute inset-0 bg-[url(/wall/how/wide-a-creases.webp)] bg-cover bg-center opacity-70 mix-blend-hard-light" />
        </div>
      </div>

      <div className="gutter grid gap-x-16 gap-y-10 pb-24 pt-8 lg:grid-cols-[7fr_5fr] lg:pb-32 lg:pt-10">
        <div>
          <div className="max-w-[19em] text-balance text-[clamp(1.75rem,3.1vw,3.5rem)] leading-[1.14] tracking-[-0.025em]">
            <h1 translate="no" className="inline font-bold">{project.title}</h1><span aria-hidden className="font-bold">.</span> <p className="inline">{project.description}</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-1 lg:mt-8">
            {action.href.startsWith("#") ? (
              <a href={action.href} className={link}>{action.label}</a>
            ) : (
              <a href={action.href} target="_blank" rel="noopener noreferrer" className={link}>
                {action.label}<span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            <Link href="/#work" className={link}>All work</Link>
          </div>
        </div>
        <dl className="grid grid-cols-[auto_1fr] content-start items-baseline gap-x-6 gap-y-3 text-base leading-snug lg:text-lg lg:leading-snug">
          {facts.map(({ term, detail, note, loud }) => (
            <div key={term} className="contents">
              <dt className="text-ink/80">{term}</dt>
              <dd className="text-pretty">
                <span className={loud ? "text-xl font-semibold leading-snug text-cobalt-ink lg:text-2xl lg:leading-snug" : ""}>{detail}</span>
                {note && <span className="mt-1 block">{note}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

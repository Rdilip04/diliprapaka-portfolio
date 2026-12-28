import type { Metadata } from "next";
import Link from "next/link";
import { Contact } from "@/components/contact/contact";
import { TornOff } from "@/components/lost/torn-off";
import { Nav } from "@/components/nav/nav";
import { Near } from "@/components/wall/near";
import { Wall } from "@/components/wall/wall";
import { PROJECTS } from "@/lib/projects";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Wall />
      <Nav />
      <div className="relative">
        <div aria-hidden className="plaster absolute inset-0 -z-10" />
        <main id="main">
          <section data-hour="1" className="gutter pt-24">
            <div className="relative flex min-h-[max(68svh,34rem)] flex-col justify-center px-[7%] py-28 sm:min-h-[max(66svh,30rem)]">
              <TornOff />
              <h1 className="painted -ml-[0.03em] max-w-[8em] pb-[0.1em] font-poster text-poster font-bold leading-[0.92]">
                Nothing hangs here.
              </h1>
              <p className="relative mt-5 max-w-md text-pretty text-lead leading-normal text-ink">
                This page doesn’t exist, or it has moved.
              </p>
              <Link
                href="/"
                className="relative mt-7 inline-flex min-h-12 w-fit items-center rounded-full bg-ink px-7 text-base font-medium text-paper transition-[scale,background-color] duration-150 hover:bg-cobalt-ink active:scale-[0.97]"
              >
                Go to the homepage
              </Link>
            </div>
          </section>
          <section data-hour="3" className="gutter pb-16 pt-16 lg:pt-20">
            <h2 className="text-lead font-semibold text-ink">Still on the wall</h2>
            <ul className="mt-5">
              {PROJECTS.map(({ slug, title, description }) => (
                <li key={slug}>
                  <Link href={`/work/${slug}`} className="group grid items-baseline gap-x-10 gap-y-1 py-4 text-ink sm:grid-cols-[minmax(11rem,2fr)_7fr]">
                    <span translate="no" className="w-fit text-[clamp(2.25rem,3.6vw,3.75rem)] font-bold leading-none tracking-[-0.035em] underline decoration-cobalt decoration-[3px] underline-offset-[0.14em] transition-[text-decoration-thickness,translate] duration-200 [font-stretch:75%] group-hover:decoration-[6px] group-active:translate-y-0.5">
                      {title}
                    </span>
                    <span className="max-w-[34em] text-pretty text-lg leading-snug lg:text-xl lg:leading-snug">{description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </main>
        <Near><Contact /></Near>
      </div>
    </>
  );
}

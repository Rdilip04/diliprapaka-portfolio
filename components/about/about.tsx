import { CV } from "@/lib/contact";
import { Years } from "./years";

export function About() {
  return (
    <section
      id="about"
      data-hour="3"
      className="mx-auto grid max-w-[110rem] scroll-mt-4 items-center gap-x-16 gap-y-14 overflow-x-clip px-6 py-20 sm:px-10 lg:min-h-svh lg:grid-cols-[5fr_7fr] lg:py-28"
    >
      <div>
        <h2 className="sr-only">About</h2>
        <p className="painted text-balance pb-[0.16em] font-poster text-[12.4vw] font-bold leading-[0.96] md:text-[clamp(2.6rem,5.1vw,5.6rem)]">
          I care about the impact more than my identity as a designer.
        </p>
        <p className="mt-8 max-w-xl text-lead leading-normal text-ink">
          Before my master’s I spent nearly two years designing for <span className="whitespace-nowrap">e-commerce</span> at
          Rapshift. Since then I’ve designed for patients recovering at home, designers using AI tools, and people who can’t put
          their phone down at night.
        </p>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-ink">
          Away from the screen I walk through cities, try new places, and work out how things work: a product, a system, or
          the people around me.
        </p>
        <a
          href={CV}
          download
          className="mt-9 inline-flex min-h-12 items-center whitespace-nowrap rounded-full bg-ink px-7 text-base font-medium text-paper transition-[background-color,transform] duration-200 hover:bg-cobalt-ink active:scale-[0.97]"
        >
          Download my CV
        </a>
      </div>
      <Years />
    </section>
  );
}

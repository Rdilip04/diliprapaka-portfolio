import { EMAIL } from "@/lib/contact";

/**
 * His name, painted on the wall. Nothing between the lettering and the page may
 * open a stacking context, or the paint stops blending with the wall.
 * `<HeroBadge />` (his ID card on a lanyard) is put away for now; to hang it
 * again, render it last inside the section.
 */
export function Hero() {
  return (
    <section
      data-hour="0"
      className="relative flex min-h-[max(86svh,36rem)] sm:min-h-[max(100svh,40rem)] flex-col justify-end overflow-x-clip px-6 pb-8 pt-24 sm:px-10 lg:pb-10 lg:pt-20"
    >
      <h1 className="painted anim-paint -ml-[0.04em] font-poster text-mural font-bold leading-[0.8]">
        Hi, I’m
        <br />
        Dilip Rapaka.
      </h1>

      <div className="relative z-10 mt-7 grid gap-x-12 gap-y-4 lg:mt-12 lg:grid-cols-[minmax(0,27rem)_minmax(0,23rem)_1fr] lg:items-start">
        <p className="anim-fade-up text-balance font-poster text-[1.75rem] leading-[1.08] tracking-[-0.025em] text-ink lg:text-[2.125rem]">
          I turn hard problems into products people can actually use.
        </p>
        <p className="anim-fade-up max-w-md text-base leading-relaxed text-ink/80 lg:text-lg lg:leading-relaxed" style={{ animationDelay: "0.08s" }}>
          A product designer based in the UK, open to junior roles. NextStep, my team project, won 1st place at BCU Innovation Fest 2025.
        </p>
        <div className="anim-fade-up mt-2 flex items-center gap-x-7 whitespace-nowrap lg:mt-3 lg:justify-end" style={{ animationDelay: "0.16s" }}>
          <a
            href="#work"
            className="inline-flex min-h-12 items-center rounded-full bg-ink px-7 text-base font-medium text-paper transition-[background-color,transform] duration-200 hover:bg-cobalt-ink active:scale-[0.97]"
          >
            See my work
          </a>
          <a
            href={`mailto:${EMAIL}`}
            className="inline-flex min-h-12 items-center text-base font-medium text-ink underline decoration-ink/40 decoration-2 underline-offset-[6px] transition-colors hover:decoration-ink"
          >
            Let’s talk
          </a>
        </div>
      </div>
    </section>
  );
}

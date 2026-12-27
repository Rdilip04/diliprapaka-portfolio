import Link from "next/link";
import { CV, EMAIL, LINKEDIN } from "@/lib/contact";
import { PROJECTS } from "@/lib/projects";
import { CopyEmail } from "./copy-email";
import { Scene } from "./scene";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Work", href: "/#work" },
      { label: "How I work", href: "/#approach" },
      { label: "About", href: "/#about" },
    ],
  },
  { title: "Case studies", links: PROJECTS.map(({ title, slug }) => ({ label: title, href: `/work/${slug}` })) },
  {
    title: "Elsewhere",
    links: [
      { label: "LinkedIn", href: LINKEDIN },
      { label: "CV (PDF)", href: CV },
    ],
  },
];

const link =
  "inline-flex min-h-11 items-center text-base text-ink underline decoration-transparent decoration-2 underline-offset-[5px] transition-colors hover:decoration-ink";

function FooterLink({ label, href }: { label: string; href: string }) {
  const leaves = href === LINKEDIN || href === CV;
  return leaves ? (
    <a href={href} target="_blank" rel="noreferrer" className={link}>{label}</a>
  ) : (
    <Link href={href} className={link}>{label}</Link>
  );
}

/** The end of the page. Whatever is above carries on as the sky, down to a printed horizon. */
export function Contact() {
  return (
    <footer id="contact" className="relative overflow-x-clip text-ink">
      <div className="relative z-[1] mx-auto grid max-w-[110rem] gap-x-16 gap-y-12 px-6 pt-20 sm:px-10 lg:grid-cols-[6fr_5fr] lg:pt-24">
        <div>
          <h2 className="painted text-balance pb-[0.16em] font-poster text-[clamp(2.75rem,5.4vw,5.5rem)] [mask-position:60px_0] font-bold leading-[0.96]">
            Hiring a junior designer? Let’s talk.
          </h2>
          <p className="mt-3 max-w-md text-lead leading-normal">I’m a product designer based in the UK.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4">
            <a
              href={`mailto:${EMAIL}`}
              className="inline-flex min-h-11 items-center text-[clamp(1.1rem,1.6vw,1.5rem)] font-medium tracking-[-0.01em] underline decoration-ink/40 decoration-2 underline-offset-[0.25em] transition-colors hover:decoration-ink"
            >
              {EMAIL}
            </a>
            <CopyEmail />
          </div>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 content-start gap-x-8 gap-y-8 sm:grid-cols-3 lg:pt-3">
          {COLUMNS.map(({ title, links }) => (
            <div key={title}>
              <h3 className="font-poster text-[1.4rem] font-bold leading-tight">{title}</h3>
              <ul className="mt-2">
                {links.map((l) => (
                  <li key={l.label}><FooterLink {...l} /></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <Scene />
      <div className="ground relative bg-ground text-shell-fg">
        <div className="mx-auto flex max-w-[110rem] flex-col gap-1 px-6 pb-7 text-sm sm:flex-row sm:justify-between sm:px-10">
          <p>© {new Date().getFullYear()} Dilip Rapaka</p>
          <p>Designed and built by Dilip.</p>
        </div>
      </div>
    </footer>
  );
}

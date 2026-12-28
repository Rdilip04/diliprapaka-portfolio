import Image from "next/image";
import { Enlarge } from "./enlarge";
import { Sheet } from "./sheet";
import { Finding, Lead, Prose } from "./words";

const FIRST_RUN = [
  { minute: "0", title: "I picked “Designer”", detail: "The next screen was an advert for a different product. Then: “Start your Pro plan to continue”." },
  { minute: "4", title: "“Connect GitHub to finish setup”", detail: "It talked about codebases and pull requests. “Maybe later” was there, but small." },
  { minute: "6", title: "A box to type in, at last", detail: "Above it: “Cloud Agents requires a Pro Account”." },
];

const caption = "mt-4 max-w-[31em] text-pretty text-lg leading-snug text-ink lg:text-xl lg:leading-snug";

/** Dilip's own first run. Never caption a tutorial screen as his. */
export function CursorProblem() {
  return (
    <section id="problem" data-hour="1.2" className="scroll-mt-4 gutter py-16 lg:py-20">
      <Finding>Six minutes, seven screens</Finding>
      <Lead className="mt-6 lg:mt-8">
        That’s how long I spent signing up to Cursor before I could ask it for anything. I’d come for Design Mode: click part of your page, say what to change, and it edits the code.
      </Lead>
      <div className="mt-10 lg:mt-12">
        <Sheet
          tear={3}
          wear="b"
          ink="bg-[#3a36f0]"
          dots="bg-[#14106e] mask-[url(/wall/dots-fall.webp)]"
          className="px-[8cqw] py-[14cqw] text-[#f4f3ee] sm:px-[5cqw] sm:py-[5.5cqw]"
        >
          <ol className="grid gap-y-10 sm:gap-y-[2.6cqw]">
            {FIRST_RUN.map(({ minute, title, detail }) => (
              <li key={minute} className="grid gap-x-[4cqw] gap-y-3 sm:grid-cols-[27cqw_1fr] sm:items-center">
                <p className="font-poster text-[17cqw] font-bold leading-[0.92] tracking-[-0.025em] text-[#ffd466] sm:text-[7.4cqw]">{minute} min</p>
                <div>
                  <h3 className="text-2xl font-bold leading-tight tracking-[-0.02em] lg:text-4xl">{title}</h3>
                  <p className="mt-2 max-w-[31em] text-pretty text-lg leading-snug lg:text-xl lg:leading-snug">{detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </Sheet>
      </div>

      <div className="mt-14 grid gap-x-16 gap-y-12 lg:mt-16 lg:grid-cols-2">
        <figure>
          <Enlarge src="/cursor/run-stack.webp" alt="My Cursor chat: it recommends Vite and React, then asks whether to go code-first, before building one screen" width={760} height={570} corners="rounded-lg" className="hung w-full">
            <Image src="/cursor/run-stack.webp" alt="My Cursor chat: it recommends Vite and React, then asks whether to go code-first, before building one screen" width={760} height={570} sizes="(min-width: 1024px) 45vw, 90vw" className="aspect-[12/5] w-full object-cover object-top" />
          </Enlarge>
          <figcaption className={caption}>The desktop app asked which technology to use, then whether to go “code-first” or “comp-first”. I’d only asked for one screen.</figcaption>
        </figure>
        <figure>
          <Enlarge src="/cursor/before-pen.webp" alt="Cursor’s browser toolbar, with a small pen icon and no label" width={864} height={360} corners="rounded-lg" className="hung w-full">
            <Image src="/cursor/before-pen.webp" alt="Cursor’s browser toolbar, with a small pen icon and no label" width={864} height={360} sizes="(min-width: 1024px) 45vw, 90vw" className="aspect-[12/5] w-full object-cover" />
          </Enlarge>
          <figcaption className={caption}>And this pen icon is Design Mode. Its name only shows when you hover over it. I found it by watching a tutorial.</figcaption>
        </figure>
      </div>

      <div className="mt-12 grid gap-x-16 gap-y-6 lg:mt-14 lg:grid-cols-2">
        <Prose>
          So I made a bet: designers who are new to code tools never reach their first edit, because the setup asks developer questions and the editor is hidden.
        </Prose>
        <Prose>
          Was it only me? I couldn’t get interviews, so I looked for public posts from stuck designers. I found ten, and only two blamed the setup. I’d wanted five. That made testing the bet matter even more.
        </Prose>
      </div>
    </section>
  );
}

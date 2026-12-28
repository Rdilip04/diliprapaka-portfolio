import Image from "next/image";
import { Enlarge } from "./enlarge";
import { Moons } from "./quietly-moons";
import { Sheet } from "./sheet";
import { Finding, Lead, Prose } from "./words";

const PRICES = [
  { src: "/quietly/before/quietly-plus.webp", alt: "The first offer: Quietly Plus, at £24.99 a year, £3.99 a month or £59.99 once", caption: "First, three plans and a free trial.", place: "" },
  { src: "/quietly/screens/keep-the-grove-growing.webp", alt: "The offer now: keep the grove growing, buy once for £9.99, nothing to renew", caption: "Now, one purchase. The £9.99 is a placeholder.", place: "mt-[14%]" },
];

const PROMISES = [
  { was: "Nothing leaves this iPhone.", now: "Your screen time stays on this iPhone." },
  { was: "Quietly has no server to send it to.", now: "Your apps and minutes are never sent anywhere." },
  { was: "Encrypted, only you can read it.", now: "In your private iCloud. Quietly can’t see it." },
];

export function QuietlyMonth() {
  return (
    <section id="month" data-hour="2.2" className="scroll-mt-4 gutter py-16 lg:py-20">
      <Finding>A month, not one night</Finding>
      <Lead className="mt-6 lg:mt-8">A full moon icon is a quiet night. An empty one is a late night. It’s never red, and never a cross.</Lead>
      <div className="mt-10 lg:mt-12">
        <Sheet
          tear={2}
          wear="b"
          ink="bg-[#14106e]"
          dots="bg-[#2521b0] mask-[url(/wall/dots-fall.webp)]"
          className="px-[6cqw] py-[14cqw] text-[#f4f3ee] sm:px-[5cqw] sm:py-[6cqw]"
        >
          <Moons />
        </Sheet>
      </div>
      <div className="mt-10 grid gap-x-16 gap-y-6 lg:mt-14 lg:grid-cols-2">
        <Prose>
          This tab used to show one week, and it measured the whole day. But a week is too short to see a habit form, and the nights were just one line under a chart.
        </Prose>
        <Prose>
          A quiet night means under 10 minutes on the apps it counts, from bedtime to 6 am. The iPhone only tells Quietly that you passed 10, never how many minutes. Ten is a guess I’d test.
        </Prose>
      </div>
    </section>
  );
}

export function QuietlyPrice() {
  return (
    <section id="price" data-hour="2.4" className="scroll-mt-4 gutter grid gap-x-16 gap-y-12 py-20 lg:grid-cols-[7fr_5fr] lg:items-center lg:py-28">
      <div>
        <Finding>Pay once, not monthly</Finding>
        <Lead className="mt-6 lg:mt-8">If Quietly works, you stop needing it. A subscription only earns from people who stay.</Lead>
        <Prose className="mt-6">
          So the first month is free, then there’s one offer. If you don’t buy, you keep everything you’ve grown and the moons keep counting. The grove just stops growing.
        </Prose>
        <Prose className="mt-5">
          I first made it free for two weeks. But I want to measure four weeks, and that would have cut off the reward halfway. A free month means less money, later. I chose it anyway.
        </Prose>
      </div>
      <div className="grid max-w-[34rem] grid-cols-2 gap-x-6 lg:gap-x-8">
        {PRICES.map(({ src, alt, caption, place }) => (
          <figure key={src} className={place}>
            <Enlarge src={src} alt={alt} width={780} height={1688} corners="rounded-[13%/6%]" className="hung w-full">
              <Image src={src} alt={alt} width={780} height={1688} sizes="(min-width: 1024px) 19vw, 44vw" className="h-auto w-full" />
            </Enlarge>
            <figcaption className="mt-5 text-pretty text-base leading-snug text-ink lg:text-lg lg:leading-snug">{caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function QuietlyPromises() {
  return (
    <section id="promises" data-hour="2.6" className="scroll-mt-4 gutter py-16 lg:py-20">
      <Finding>Three promises weren’t true</Finding>
      <Lead className="mt-6 lg:mt-8">I had Claude challenge every claim in the app. These three didn’t hold up, so I changed the words.</Lead>
      <ul className="mt-10 grid gap-8 text-[clamp(1.375rem,3.1vw,3.5rem)] leading-[1.2] tracking-[-0.02em] text-ink lg:mt-12 lg:gap-10">
        {PROMISES.map(({ was, now }) => (
          <li key={was}>
            <del className="decoration-cobalt decoration-[0.09em]">{was}</del>
            <ins className="mt-1 block font-bold no-underline">{now}</ins>
          </li>
        ))}
      </ul>
      <div className="mt-12 grid gap-x-16 gap-y-6 lg:mt-14 lg:grid-cols-2 lg:gap-y-8">
        <Prose>
          One feature, sharing your grove with a neighbour, needs a server. And Apple usually holds the key to an iCloud backup, so “only you” was wrong too.
        </Prose>
        <Prose>
          <b>What Claude did.</b> It built the 76 screens from my rules, made the film, and looked for holes. It also ended my claim that acting at bedtime was new. Apple already does it.
        </Prose>
        <Prose className="lg:col-start-2">
          <b>What I decided.</b> A late night costs nothing. The month of moons. Paying once. How it looks, and how it talks to you.
        </Prose>
      </div>
    </section>
  );
}

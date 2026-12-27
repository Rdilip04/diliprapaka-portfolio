import Link from "next/link";
import { Nav } from "@/components/nav/nav";
import { Wall } from "@/components/wall/wall";

export default function NotFound() {
  return (
    <>
      <Wall />
      <Nav />
      <main id="main" className="mx-auto flex min-h-svh max-w-[90rem] flex-col justify-center px-6 sm:px-10">
        <h1 className="font-poster text-poster text-ink">Nothing hangs here.</h1>
        <p className="mt-6 max-w-md text-lead leading-relaxed text-ink/85">
          This page doesn’t exist, or it has moved. My work is still on the homepage.
        </p>
        <Link
          href="/#work"
          className="mt-9 inline-flex min-h-12 w-fit items-center rounded-full bg-ink px-7 text-base font-medium text-paper transition-[background-color,transform] duration-200 hover:bg-cobalt-ink active:scale-[0.97]"
        >
          See my work
        </Link>
      </main>
    </>
  );
}

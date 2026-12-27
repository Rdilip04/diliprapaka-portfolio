import { About } from "@/components/about/about";
import { Contact } from "@/components/contact/contact";
import { Hero } from "@/components/hero/hero";
import { Nav } from "@/components/nav/nav";
import { Practice } from "@/components/practice/practice";
import { Near } from "@/components/wall/near";
import { Wall } from "@/components/wall/wall";
import { Work } from "@/components/work/work";

export default function Home() {
  return (
    <>
      <Wall />
      <Nav />
      <div className="relative">
        <div aria-hidden className="plaster absolute inset-0 -z-10" />
        <main id="main">
          <Hero />
          <Work />
          <Near><Practice /></Near>
          <Near><About /></Near>
        </main>
        <Near><Contact /></Near>
      </div>
    </>
  );
}

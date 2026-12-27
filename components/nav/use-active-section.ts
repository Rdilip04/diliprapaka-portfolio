import { useEffect, useState } from "react";

/** The section crossing the middle of the screen, or null above the first one. */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sections = ids.map((id) => document.getElementById(id)).filter((el) => el !== null);
    if (sections.length === 0) return;
    const inside = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        // A fast scroll can deliver a section arriving and leaving in one go.
        for (const { isIntersecting, target } of entries) {
          if (isIntersecting) inside.add(target.id);
          else inside.delete(target.id);
        }
        const here = ids.find((id) => inside.has(id));
        if (here) setActive(here);
        else if (sections[0].getBoundingClientRect().top > 0) setActive(null);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

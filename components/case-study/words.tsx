import type { ReactNode } from "react";

/** What a section found, painted on the wall. One per section, and nothing else there shouts. */
export function Finding({ children }: { children: ReactNode }) {
  return (
    <h2 className="painted -ml-[0.03em] text-balance font-poster text-[clamp(3rem,7.6vw,8.5rem)] font-bold leading-[0.92] tracking-[-0.025em]">
      {children}
    </h2>
  );
}

/** The one or two sentences to read if you read nothing else in the section. */
export function Lead({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`max-w-[27em] text-pretty text-[clamp(1.375rem,1.95vw,2rem)] leading-[1.32] tracking-[-0.015em] text-ink ${className}`}>
      {children}
    </p>
  );
}

export function Prose({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`max-w-[31em] text-pretty text-lg leading-[1.55] text-ink lg:text-xl lg:leading-[1.55] ${className}`}>{children}</p>;
}

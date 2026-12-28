export interface Project {
  slug: "nextstep" | "cursor" | "quietly";
  title: string;
  description: string;
  /** What came of it, said plainly. */
  outcome: string;
  role: string;
}

export const PROJECTS: readonly Project[] = [
  {
    slug: "nextstep",
    title: "NextStep",
    description: "A rehabilitation app that helps outpatients keep up with recovery once they’re home.",
    outcome: "1st place, BCU Innovation Fest 2025",
    role: "Team of four, 12 weeks",
  },
  {
    slug: "cursor",
    title: "Cursor",
    description: "A concept that lets designers edit a page while Cursor is still building it.",
    outcome: "All three testers misread the wait, so I redesigned around it",
    role: "Solo concept, 3 weeks",
  },
  {
    slug: "quietly",
    title: "Quietly",
    description: "An iPhone app concept for putting your phone down at bedtime.",
    outcome: "It punished late nights, so I redesigned it to take nothing away",
    role: "Solo concept, October 2026, not tested with people yet",
  },
];

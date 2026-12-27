"use client";

import LanyardBadge from "@/components/ui/lanyard-badge";
import { useMedia } from "@/lib/use-media";
import { IdCardBack, IdCardFront } from "./id-card";
import { ScaledCard } from "./scaled-card";

/** His ID card on a lanyard, hung in the hero's top right corner. */
export function HeroBadge() {
  const isDesktop = useMedia("(min-width: 1360px)", true);
  const isLaptop = useMedia("(min-width: 1024px)", true);
  const isTablet = useMedia("(min-width: 640px)", true);
  const cardWidth = isDesktop ? 190 : isLaptop ? 140 : isTablet ? 176 : 150;

  return (
    <div data-badge className="pointer-events-none absolute right-0 top-0 z-20 h-[23rem] w-[72%] sm:h-[26rem] sm:w-[56%] lg:h-[48%] lg:w-[40%]">
      <LanyardBadge
        reel
        height="100%"
        cardWidth={cardWidth}
        maxStretch={isTablet ? 260 : 170}
        flipButton={false}
        className="pointer-events-none overflow-visible!"
        strapColor="#2521b0"
        inkColor="#dddcff"
        strapText="Dilip Rapaka"
        strapLabel="Product designer"
        label="Dilip Rapaka's ID badge. Pull it down, or press to turn it over."
        front={<ScaledCard width={cardWidth}><IdCardFront /></ScaledCard>}
        back={<ScaledCard width={cardWidth}><IdCardBack /></ScaledCard>}
      />
    </div>
  );
}

import Image from "next/image";
import { Enlarge } from "./enlarge";

/** One of the exported app screens. The files have dark corners outside the handset, so they are clipped. */
export function Phone({ screen, alt, sizes, className = "" }: { screen: string; alt: string; sizes: string; className?: string }) {
  const src = `/nextstep/${screen}.webp`;
  return (
    <Enlarge src={src} alt={alt} width={830} height={1686} corners="rounded-[13%/6.4%]" className={`aspect-[830/1686] bg-white ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
    </Enlarge>
  );
}

import Image from "next/image";

/** One of the exported app screens. The files have dark corners outside the handset, so they are clipped. */
export function Phone({ screen, alt, sizes, className = "" }: { screen: string; alt: string; sizes: string; className?: string }) {
  return (
    <div className={`relative aspect-[830/1686] overflow-hidden rounded-[13%/6.4%] bg-white ${className}`}>
      <Image src={`/nextstep/${screen}.webp`} alt={alt} fill sizes={sizes} className="object-cover" />
    </div>
  );
}

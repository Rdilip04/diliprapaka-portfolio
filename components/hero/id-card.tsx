import Image from "next/image";
import { EMAIL } from "@/lib/contact";

// The two faces of the ID badge, laid out for a card 170px wide. The badge
// component turns them in 3D, so they are plain layout with no state. Printed
// objects keep their colours in both themes, so nothing here uses ink or paper.
const BARS = [3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 3, 1, 1, 2, 3, 1, 2, 2, 1, 3, 1, 2, 1, 3];

export function IdCardFront() {
  return (
    <div className="relative flex h-full w-full flex-col bg-[#f7f8fa] text-[#14181f]">
      <div className="relative h-[142px] w-full overflow-hidden bg-[#2f2be6]">
        <Image
          src="/dilip-hero.jpg"
          alt=""
          fill
          sizes="210px"
          loading="eager"
          draggable={false}
          className="object-cover object-[50%_12%]"
        />
      </div>
      <div className="flex flex-1 flex-col px-3 pb-2.5 pt-2.5">
        <p className="font-poster text-[25px] leading-[0.92]">
          Dilip
          <br />
          Rapaka
        </p>
        <p className="mt-1.5 text-[9.5px] font-medium text-[#2521b0]">Product designer</p>
        <div aria-hidden className="mt-auto flex h-3.5 items-stretch gap-[1.5px]">
          {BARS.map((w, i) => (
            <span key={i} className="bg-[#14181f]" style={{ width: w }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function IdCardBack() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between bg-[#2521b0] p-3 pt-7 text-[#f7f8fa]">
      <p className="font-poster text-[56px]">Dilip.</p>
      <div className="space-y-1.5 text-[9px] leading-snug">
        <p className="font-medium">If found, please hire.</p>
        <p className="break-all text-[#dddcff]">{EMAIL}</p>
      </div>
    </div>
  );
}

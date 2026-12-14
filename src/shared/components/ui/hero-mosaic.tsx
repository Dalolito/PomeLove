import type { ReactNode } from 'react';

type HeroMosaicProps = {
  main: ReactNode;
  top: ReactNode;
  bottom: ReactNode;
};

// the main cell: 1.35fr of the half 1240px container on desktop, 2fr on the phone
export const HERO_MOSAIC_MAIN_SIZES =
  '(min-width: 1240px) 340px, (min-width: 768px) 30vw, 66vw';
export const HERO_MOSAIC_SMALL_SIZES =
  '(min-width: 1240px) 250px, (min-width: 768px) 22vw, 33vw';

const SMALL_CELL_CLASS =
  'bg-surface relative overflow-hidden rounded-[14px] md:rounded-[20px]';

// DESIGN.md §5 "Home": the hero mosaic, one tall cell beside two small ones.
// Each cell is positioned, so its content fills it (next/image fill or a video)
export default function HeroMosaic({ main, top, bottom }: HeroMosaicProps) {
  return (
    // the mosaic goes first on the phone; the h1 stays first in the DOM
    <div className="order-first grid h-[300px] grid-cols-[2fr_1fr] grid-rows-2 gap-2 md:order-none md:h-[560px] md:grid-cols-[1.35fr_1fr] md:gap-3.5">
      <div className="bg-surface md:rounded-image relative row-span-2 overflow-hidden rounded-[20px]">
        {main}
      </div>
      <div className={SMALL_CELL_CLASS}>{top}</div>
      <div className={SMALL_CELL_CLASS}>{bottom}</div>
    </div>
  );
}

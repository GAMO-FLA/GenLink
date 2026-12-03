import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { EducationScene, EnergyScene, FarmingScene, HealthScene, LogisticsScene, MobileMoneyScene, WaterScene } from '@/components/site/SectorArt';

interface TileProps {
  /** left, top, width, height as percentages of the collage box. */
  box: [number, number, number, number];
  background: string;
  z: number;
  order: number;
  /** Small tilt in degrees; a few tiles lean so the stack looks hand-placed. */
  tilt?: number;
  className?: string;
  children?: ReactNode;
}

/*
 * One-time entrance, in CSS: the resting state is the visible one, so the art shows even if the
 * animation never runs. Skipped entirely under reduced motion.
 */
const ENTRANCE = 'animate-in fade-in duration-[280ms] ease-out fill-mode-backwards motion-reduce:animate-none';

/** One grainy gradient tile, placed by percentage so the whole collage scales as a unit. */
function Tile({ box, background, z, order, tilt = 0, className, children }: TileProps) {
  const [left, top, width, height] = box;
  return (
    <div
      className={cn('site-grain absolute isolate overflow-hidden rounded-[3.5cqw] shadow-[0_2.2cqw_5cqw_-2cqw_rgba(26,20,96,0.45)]', ENTRANCE, 'zoom-in-95 slide-in-from-bottom-2', className)}
      style={{
        left: `${left}%`,
        top: `${top}%`,
        width: `${width}%`,
        height: `${height}%`,
        zIndex: z,
        background,
        rotate: tilt ? `${tilt}deg` : undefined,
        animationDelay: `${50 + order * 35}ms`,
      }}
    >
      {children}
    </div>
  );
}

/**
 * Hero art: seven overlapping cards, each a scene from a sector that matters across Africa
 * (education, health, energy, farming, logistics, mobile money, water), stacked so some sit behind others.
 * Decorative only. Colours are fixed art colours and do not follow the theme.
 */
export function HeroCollage({ className }: { className?: string }) {
  return (
    <div className={cn('relative aspect-square w-full [container-type:inline-size]', className)} aria-hidden="true">
      {/* Back layer */}
      <Tile box={[0, 5, 38, 45]} z={2} order={1} tilt={-2} background="linear-gradient(135deg, #ffd23f 0%, #c9e6f6 50%, #8b6bff 100%)">
        <EducationScene />
      </Tile>
      <Tile box={[62, 7, 38, 45]} z={2} order={2} tilt={2} background="linear-gradient(215deg, #1f8fff 0%, #8fd3ff 48%, #ffe27a 100%)">
        <EnergyScene />
      </Tile>
      <Tile box={[31, 63, 38, 37]} z={6} order={3} tilt={-1.5} background="linear-gradient(180deg, #8fd3ff 0%, #c4c2ff 58%, #e9e4ff 100%)">
        <WaterScene />
      </Tile>

      {/* Middle layer */}
      <Tile box={[31, 0, 38, 42]} z={4} order={4} tilt={1} background="linear-gradient(200deg, #19e0c7 0%, #1f8fff 55%, #3b2bd6 100%)">
        <HealthScene />
      </Tile>
      <Tile box={[1, 51, 38, 44]} z={5} order={5} tilt={1.5} background="linear-gradient(150deg, #f6e56b 0%, #9be36a 50%, #2fc98f 100%)">
        <FarmingScene />
      </Tile>
      <Tile box={[61, 53, 38, 44]} z={5} order={6} tilt={-2} background="linear-gradient(160deg, #cdb8ff 0%, #b9c8ff 55%, #cdf3ea 100%)">
        <MobileMoneyScene />
      </Tile>

      {/* Front */}
      <Tile box={[31, 36, 38, 31]} z={8} order={7} tilt={-1} className="rounded-[4cqw]" background="linear-gradient(160deg, #ffe27a 0%, #a8e6cf 48%, #6aa0ff 100%)">
        <LogisticsScene />
      </Tile>
    </div>
  );
}

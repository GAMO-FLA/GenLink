import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { EducationScene, EnergyScene, FarmingScene, HealthScene, MobileMoneyScene, WaterScene } from './SectorArt';

interface TileProps {
  /** left, top, width, height as percentages of the collage box. */
  box: [number, number, number, number];
  background: string;
  z: number;
  order: number;
  className?: string;
  children?: ReactNode;
}

/*
 * One-time entrance, in CSS: the resting state is the visible one, so the art shows even if the
 * animation never runs. Skipped entirely under reduced motion.
 */
const ENTRANCE = 'animate-in fade-in duration-[280ms] ease-out fill-mode-backwards motion-reduce:animate-none';

/** One grainy gradient tile, placed by percentage so the whole collage scales as a unit. */
function Tile({ box, background, z, order, className, children }: TileProps) {
  const [left, top, width, height] = box;
  return (
    <div
      className={cn('site-grain absolute isolate overflow-hidden rounded-[3.5cqw]', ENTRANCE, 'zoom-in-95 slide-in-from-bottom-2', className)}
      style={{
        left: `${left}%`,
        top: `${top}%`,
        width: `${width}%`,
        height: `${height}%`,
        zIndex: z,
        background,
        animationDelay: `${50 + order * 35}ms`,
      }}
    >
      {children}
    </div>
  );
}

/** A circle placed by percentage of its tile and sized in collage units. */
const dot = (left: number, top: number, size: number): CSSProperties => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${size}cqw`,
  height: `${size}cqw`,
});

const MARK_MASK: CSSProperties = {
  WebkitMaskImage: 'url(/logo1.png)',
  maskImage: 'url(/logo1.png)',
  WebkitMaskSize: 'contain',
  maskSize: 'contain',
  WebkitMaskRepeat: 'no-repeat',
  maskRepeat: 'no-repeat',
  WebkitMaskPosition: 'center',
  maskPosition: 'center',
};

/**
 * Hero art: six tiles, each a scene from a sector that matters across Africa (education, farming,
 * health, water, energy, mobile money), around a smaller tile with the GenLink mark.
 * Decorative only. Colours are fixed art colours and do not follow the theme.
 */
export function HeroCollage({ className }: { className?: string }) {
  return (
    <div className={cn('relative aspect-square w-full [container-type:inline-size]', className)} aria-hidden="true">
      {/* Left column */}
      <Tile box={[2, 7, 31, 41]} z={2} order={1} background="linear-gradient(135deg, #ffc24b 0%, #ff7a59 48%, #ff4fa3 100%)">
        <EducationScene />
      </Tile>
      <Tile box={[2, 52, 31, 41]} z={2} order={2} background="linear-gradient(150deg, #f6e56b 0%, #9be36a 50%, #2fc98f 100%)">
        <FarmingScene />
      </Tile>

      {/* Middle column */}
      <Tile box={[36, 0, 28, 34]} z={2} order={3} background="linear-gradient(200deg, #19e0c7 0%, #1f8fff 55%, #3b2bd6 100%)">
        <HealthScene />
      </Tile>
      <Tile
        box={[36, 37, 28, 26]}
        z={10}
        order={0}
        className="rounded-[4.5cqw] shadow-[0_3cqw_7cqw_-2cqw_rgba(26,20,96,0.55)]"
        background="linear-gradient(145deg, #171158 0%, #3526c9 55%, #7a55ff 100%)"
      >
        <span
          className="absolute rounded-full"
          style={{ ...dot(48, -20, 36), background: 'radial-gradient(circle, rgba(143,252,255,0.38) 0%, rgba(143,252,255,0) 65%)' }}
        />
        <span className="absolute inset-[14%] bg-[#fff]" style={MARK_MASK} />
      </Tile>
      <Tile box={[36, 66, 28, 34]} z={2} order={4} background="linear-gradient(180deg, #8fd3ff 0%, #c4c2ff 58%, #ffd9e6 100%)">
        <WaterScene />
      </Tile>

      {/* Right column */}
      <Tile box={[67, 7, 31, 41]} z={2} order={5} background="linear-gradient(215deg, #ff3d8b 0%, #ff8a3d 55%, #ffd23f 100%)">
        <EnergyScene />
      </Tile>
      <Tile box={[67, 52, 31, 41]} z={2} order={6} background="linear-gradient(160deg, #cdb8ff 0%, #e9c4f2 60%, #ffd3e2 100%)">
        <MobileMoneyScene />
      </Tile>

      {/* Links between the tiles, running along the gutters */}
      <svg
        className={cn('absolute inset-0 z-20 size-full overflow-visible', ENTRANCE)}
        style={{ animationDelay: '450ms' }}
        viewBox="0 0 100 100"
        fill="none"
      >
        <g stroke="#fff" strokeWidth="0.5" strokeLinecap="round">
          <path d="M34.5 27 V73" />
          <path d="M65.5 27 V73" />
          <path d="M34.5 50 H36 M64 50 H65.5" />
        </g>
        <g fill="#fff" stroke="#131619" strokeWidth="0.45">
          <circle cx="34.5" cy="27" r="1.3" />
          <circle cx="34.5" cy="50" r="1.3" />
          <circle cx="34.5" cy="73" r="1.3" />
          <circle cx="65.5" cy="27" r="1.3" />
          <circle cx="65.5" cy="50" r="1.3" />
          <circle cx="65.5" cy="73" r="1.3" />
        </g>
      </svg>
    </div>
  );
}

import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { EducationScene, EnergyScene, FarmingScene, HealthScene, LogisticsScene, MobileMoneyScene, WaterScene } from './SectorArt';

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

/** Small white badge carrying a sector glyph, set where two cards meet. */
function Badge({ left, top, glyph, color, order }: { left: number; top: number; glyph: ReactNode; color: string; order: number }) {
  return (
    <span
      className={cn(
        'absolute z-20 flex size-[8.5cqw] items-center justify-center rounded-full bg-[#fff] shadow-[0_1.2cqw_2.6cqw_-0.8cqw_rgba(26,20,96,0.5)]',
        ENTRANCE,
        'zoom-in-50',
      )}
      style={{ left: `${left}%`, top: `${top}%`, color, animationDelay: `${300 + order * 50}ms` }}
    >
      <svg viewBox="0 0 24 24" className="size-[55%]" fill="currentColor" aria-hidden="true">
        {glyph}
      </svg>
    </span>
  );
}

const GLYPHS = {
  book: <path d="M3 5.5C6 4 9.5 4 12 6c2.5-2 6-2 9-.5V19c-3-1.5-6.500-1.500-9 .5-2.500-2-6-2-9-.5Z M12 6v13.500" fillRule="evenodd" />,
  bolt: <path d="M13.500 2 5 13.500h5.500L9.500 22 19 9.500h-5.500Z" />,
  cross: <path d="M9.500 3.500h5v6h6v5h-6v6h-5v-6h-6v-5h6Z" />,
  drop: <path d="M12 2.500s-6.500 7.500-6.500 12a6.500 6.500 0 0 0 13 0c0-4.500-6.500-12-6.500-12Z" />,
  sprout: <path d="M11 21v-9C11 7.500 8 5 3.500 5 3.500 9.500 6 12 11 12Zm2-5c0-4 3-6.500 7.500-6.500C20.500 13.500 18 16 13 16Z" />,
  coin: <path fillRule="evenodd" d="M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19Zm0 4.500a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z" />,
};

/**
 * Hero art: seven overlapping cards, each a scene from a sector that matters across Africa
 * (education, health, energy, farming, logistics, mobile money, water), stacked so some sit behind others.
 * Decorative only. Colours are fixed art colours and do not follow the theme.
 */
export function HeroCollage({ className }: { className?: string }) {
  return (
    <div className={cn('relative aspect-square w-full [container-type:inline-size]', className)} aria-hidden="true">
      {/* Back layer */}
      <Tile box={[0, 5, 38, 45]} z={2} order={1} tilt={-2} background="linear-gradient(135deg, #ffc24b 0%, #ff7a59 48%, #ff4fa3 100%)">
        <EducationScene />
      </Tile>
      <Tile box={[62, 7, 38, 45]} z={2} order={2} tilt={2} background="linear-gradient(215deg, #ff3d8b 0%, #ff8a3d 55%, #ffd23f 100%)">
        <EnergyScene />
      </Tile>
      <Tile box={[31, 63, 38, 37]} z={6} order={3} tilt={-1.5} background="linear-gradient(180deg, #8fd3ff 0%, #c4c2ff 58%, #ffd9e6 100%)">
        <WaterScene />
      </Tile>

      {/* Middle layer */}
      <Tile box={[31, 0, 38, 42]} z={4} order={4} tilt={1} background="linear-gradient(200deg, #19e0c7 0%, #1f8fff 55%, #3b2bd6 100%)">
        <HealthScene />
      </Tile>
      <Tile box={[1, 51, 38, 44]} z={5} order={5} tilt={1.5} background="linear-gradient(150deg, #f6e56b 0%, #9be36a 50%, #2fc98f 100%)">
        <FarmingScene />
      </Tile>
      <Tile box={[61, 53, 38, 44]} z={5} order={6} tilt={-2} background="linear-gradient(160deg, #cdb8ff 0%, #e9c4f2 60%, #ffd3e2 100%)">
        <MobileMoneyScene />
      </Tile>

      {/* Front */}
      <Tile box={[31, 36, 38, 31]} z={8} order={7} tilt={-1} className="rounded-[4cqw]" background="linear-gradient(160deg, #ffd86b 0%, #ff9a6b 45%, #c75bff 100%)">
        <LogisticsScene />
      </Tile>

      {/* Sector badges where cards meet */}
      <Badge left={32} top={3} glyph={GLYPHS.book} color="#ff4fa3" order={0} />
      <Badge left={60} top={37} glyph={GLYPHS.bolt} color="#ff8a00" order={1} />
      <Badge left={28} top={49} glyph={GLYPHS.sprout} color="#17a86f" order={2} />
      <Badge left={63} top={5} glyph={GLYPHS.cross} color="#ff4f6d" order={3} />
      <Badge left={62} top={62} glyph={GLYPHS.coin} color="#f0b400" order={4} />
      <Badge left={26} top={80} glyph={GLYPHS.drop} color="#2f9bff" order={5} />
    </div>
  );
}

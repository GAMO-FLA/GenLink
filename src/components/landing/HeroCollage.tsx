import { useState, type PointerEvent, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue, type Variants } from 'framer-motion';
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
  /** How far this card drifts with the pointer, in px. Front cards drift more than back ones. */
  depth: number;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  still: boolean;
  className?: string;
  children?: ReactNode;
}

/** Entrance: each card rises into place a beat after the one before it. Replays whenever the hero scrolls back into view. */
const entrance: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.94 },
  show: (order: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.05 + order * 0.07 },
  }),
};

/**
 * One grainy gradient tile, placed by percentage so the whole collage scales as a unit.
 * Outer layer: position, stacking and pointer drift. Inner layer: entrance and hover.
 */
function Tile({ box, background, z, order, tilt = 0, depth, pointerX, pointerY, still, className, children }: TileProps) {
  const [left, top, width, height] = box;
  const [hovered, setHovered] = useState(false);
  const x = useTransform(pointerX, (v) => v * depth);
  const y = useTransform(pointerY, (v) => v * depth);

  return (
    <motion.div
      className="absolute"
      style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, zIndex: hovered ? 20 : z, x: still ? 0 : x, y: still ? 0 : y }}
    >
      <motion.div
        className={cn('site-grain isolate h-full w-full overflow-hidden rounded-[3.5cqw] shadow-[0_2.2cqw_5cqw_-2cqw_rgba(26,20,96,0.45)]', className)}
        style={{ background, rotate: tilt }}
        variants={still ? undefined : entrance}
        custom={order}
        initial={still ? false : 'hidden'}
        whileInView={still ? undefined : 'show'}
        viewport={{ once: false, amount: 0.25 }}
        whileHover={still ? undefined : { scale: 1.045, rotate: tilt * 0.3, y: -8, transition: { type: 'spring', stiffness: 260, damping: 20 } }}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/**
 * Hero art: seven overlapping cards, each a scene from a sector that matters across Africa
 * (education, health, energy, farming, logistics, mobile money, water), stacked so some sit behind others.
 * Decorative only. Colours are fixed art colours and do not follow the theme.
 *
 * Motion is kept small: a staggered entrance, a gentle pointer drift, and a lift on hover.
 * All of it is off under reduced motion, and the pointer drift only follows a mouse (not touch).
 */
export function HeroCollage({ className }: { className?: string }) {
  const reduced = useReducedMotion() ?? false;
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const pointerX = useSpring(rawX, { stiffness: 90, damping: 18, mass: 0.6 });
  const pointerY = useSpring(rawY, { stiffness: 90, damping: 18, mass: 0.6 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    rawX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawY.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const onLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const shared = { pointerX, pointerY, still: reduced };

  return (
    <div
      className={cn('relative aspect-square w-full [container-type:inline-size]', className)}
      aria-hidden="true"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {/* Back layer */}
      <Tile box={[0, 5, 38, 45]} z={2} order={1} tilt={-2} depth={8} {...shared} background="linear-gradient(135deg, #ffd23f 0%, #c9e6f6 50%, #8b6bff 100%)">
        <EducationScene />
      </Tile>
      <Tile box={[62, 7, 38, 45]} z={2} order={2} tilt={2} depth={8} {...shared} background="linear-gradient(215deg, #1f8fff 0%, #8fd3ff 48%, #ffe27a 100%)">
        <EnergyScene />
      </Tile>
      <Tile box={[31, 63, 38, 37]} z={6} order={3} tilt={-1.5} depth={16} {...shared} background="linear-gradient(180deg, #8fd3ff 0%, #c4c2ff 58%, #e9e4ff 100%)">
        <WaterScene />
      </Tile>

      {/* Middle layer */}
      <Tile box={[31, 0, 38, 42]} z={4} order={4} tilt={1} depth={12} {...shared} background="linear-gradient(200deg, #19e0c7 0%, #1f8fff 55%, #3b2bd6 100%)">
        <HealthScene />
      </Tile>
      <Tile box={[1, 51, 38, 44]} z={5} order={5} tilt={1.5} depth={14} {...shared} background="linear-gradient(150deg, #f6e56b 0%, #9be36a 50%, #2fc98f 100%)">
        <FarmingScene />
      </Tile>
      <Tile box={[61, 53, 38, 44]} z={5} order={6} tilt={-2} depth={14} {...shared} background="linear-gradient(160deg, #cdb8ff 0%, #b9c8ff 55%, #cdf3ea 100%)">
        <MobileMoneyScene />
      </Tile>

      {/* Front */}
      <Tile box={[31, 36, 38, 31]} z={8} order={7} tilt={-1} depth={22} {...shared} className="rounded-[4cqw]" background="linear-gradient(160deg, #ffe27a 0%, #a8e6cf 48%, #6aa0ff 100%)">
        <LogisticsScene />
      </Tile>
    </div>
  );
}

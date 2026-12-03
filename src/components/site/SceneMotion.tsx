import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue, type Variants } from 'framer-motion';
import { cn } from '@/lib/utils';

/*
 * The brand art's motion, shared by every illustration on the public site (same feel as the home hero collage):
 * a staggered entrance that replays when the art scrolls back into view, a lift on hover, and a gentle pointer drift.
 * All of it is off under reduced motion, and the drift only follows a mouse (not touch).
 *
 *   <DriftGroup className="relative ...">                      optional: lets tiles inside drift with the pointer
 *     <SceneMotion className="absolute ... rotate-6" tilt={6} order={1} depth={12}>
 *       <div className="h-full w-full ...">art</div>
 *     </SceneMotion>
 *   </DriftGroup>
 *
 * SceneMotion's own element keeps the placement classes (position, size, Tailwind rotate) untouched; the motion
 * runs on layers inside it, so layout at rest is exactly what the classes say.
 */

type Pointer = { x: MotionValue<number>; y: MotionValue<number> };
const DriftContext = createContext<Pointer | null>(null);

/** Container whose SceneMotion children drift with the mouse. Renders one div with the given classes. */
export function DriftGroup({ children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const reduced = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 90, damping: 18, mass: 0.6 });
  const y = useSpring(rawY, { stiffness: 90, damping: 18, mass: 0.6 });

  // Listens on the window so it also works when the group itself is pointer-events-none.
  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !ref.current) return;
      const r = ref.current.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      const near = Math.abs(nx) < 0.75 && Math.abs(ny) < 0.75;
      const clamp = (v: number) => Math.max(-0.5, Math.min(0.5, v));
      rawX.set(near ? clamp(nx) : 0);
      rawY.set(near ? clamp(ny) : 0);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduced, rawX, rawY]);

  return (
    <DriftContext.Provider value={reduced ? null : { x, y }}>
      <div ref={ref} {...rest}>
        {children}
      </div>
    </DriftContext.Provider>
  );
}

const entrance: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.94 },
  show: (delay: number) => ({ opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1], delay } }),
};

export interface SceneMotionProps {
  /** Place in the stagger: each step waits 0.07s more. */
  order?: number;
  /** Extra delay in seconds, on top of the stagger. */
  delay?: number;
  /** The tilt the placement classes give (e.g. 6 for rotate-6); hover straightens it most of the way. */
  tilt?: number;
  /** 'self' lifts on its own hover, 'group' lifts when a parent `.group` (e.g. a card) is hovered, false for none. */
  hover?: 'self' | 'group' | false;
  /** How far it drifts with the pointer, in px, inside a DriftGroup. Front pieces drift more. */
  depth?: number;
  /** Replay the entrance each time it scrolls back into view. */
  replay?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

/** Wraps one piece of art with the shared entrance, hover lift and pointer drift. Children should fill it (h-full w-full). */
export function SceneMotion({ order = 0, delay = 0, tilt = 0, hover = 'self', depth = 0, replay = true, className, style, children }: SceneMotionProps) {
  const reduced = useReducedMotion() ?? false;
  const pointer = useContext(DriftContext);
  const [hovered, setHovered] = useState(false);
  const zero = useMotionValue(0);
  const driftX = useTransform(pointer?.x ?? zero, (v) => v * depth);
  const driftY = useTransform(pointer?.y ?? zero, (v) => v * depth);

  if (reduced) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }

  const content = hover === 'group' ? (
    <div className="h-full w-full transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.04]">{children}</div>
  ) : (
    children
  );

  const animated = (
    <motion.div
      className="h-full w-full"
      variants={entrance}
      custom={0.05 + order * 0.07 + delay}
      initial="hidden"
      whileInView="show"
      viewport={{ once: !replay, amount: 0.25 }}
      whileHover={hover === 'self' ? { scale: 1.045, rotate: -tilt * 0.7, y: -8, transition: { type: 'spring', stiffness: 260, damping: 20 } } : undefined}
      onHoverStart={hover === 'self' ? () => setHovered(true) : undefined}
      onHoverEnd={hover === 'self' ? () => setHovered(false) : undefined}
    >
      {content}
    </motion.div>
  );

  return (
    <div className={className} style={hovered ? { ...style, zIndex: 30 } : style}>
      {pointer && depth ? (
        <motion.div className="h-full w-full" style={{ x: driftX, y: driftY }}>
          {animated}
        </motion.div>
      ) : (
        animated
      )}
    </div>
  );
}

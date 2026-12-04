import { useRef, type ComponentType, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion, type Transition, type Variants } from 'framer-motion';
import { cn } from '@/lib/utils';
import { DriftGroup, SceneMotion, type SceneMotionProps } from './SceneMotion';
import { EducationScene, EnergyScene, FarmingScene, HealthScene, LogisticsScene, MobileMoneyScene, WaterScene } from './SectorArt';

/*
 * Brand art kit. The illustrated sector scenes (SectorArt.tsx) are GenLink's picture language, so every
 * page that needs a picture uses them: framed in a rounded gradient tile, tilted a little, sometimes
 * overlapped. Fixed art colours (they do not follow the theme); decorative, so always aria-hidden.
 */

export type SceneKey = 'education' | 'health' | 'energy' | 'farming' | 'mobileMoney' | 'water' | 'logistics';

const SCENES: Record<SceneKey, { Scene: ComponentType; background: string }> = {
  education: { Scene: EducationScene, background: 'linear-gradient(135deg, #7fe3d3 0%, #c9e6f6 50%, #8b6bff 100%)' },
  energy: { Scene: EnergyScene, background: 'linear-gradient(215deg, #1f8fff 0%, #8fd3ff 48%, #c6f3ea 100%)' },
  water: { Scene: WaterScene, background: 'linear-gradient(180deg, #8fd3ff 0%, #c4c2ff 58%, #e9e4ff 100%)' },
  health: { Scene: HealthScene, background: 'linear-gradient(200deg, #19e0c7 0%, #1f8fff 55%, #3b2bd6 100%)' },
  farming: { Scene: FarmingScene, background: 'linear-gradient(150deg, #c3f0b0 0%, #9be36a 50%, #2fc98f 100%)' },
  mobileMoney: { Scene: MobileMoneyScene, background: 'linear-gradient(160deg, #cdb8ff 0%, #b9c8ff 55%, #cdf3ea 100%)' },
  logistics: { Scene: LogisticsScene, background: 'linear-gradient(160deg, #c4b5ff 0%, #a8e6cf 48%, #6aa0ff 100%)' },
};

const SCENE_KEYS = Object.keys(SCENES) as SceneKey[];

// Category words that point at a scene, checked in this order.
const HINTS: [SceneKey, RegExp][] = [
  ['health', /health|medic|clinic|care|bio|pharma/],
  ['farming', /agri|farm|food|crop|livestock/],
  ['education', /edu|learn|school|student|training|skill|teach/],
  ['water', /water|sanit|hygiene|environment/],
  ['energy', /energy|solar|power|electric|iot|climate|renew|hardware/],
  ['mobileMoney', /fin|bank|pay|money|credit|commerce|trade|market|retail/],
  ['logistics', /logistic|transport|delivery|supply|mobility|travel|tourism/],
];

/**
 * A scene for an item. If its categories mention a sector the matching scene is used; otherwise one is picked
 * from the seed (an id or any string), so the same item always gets the same picture.
 */
export function sceneFor(seed: string, hints: readonly string[] = []): SceneKey {
  const words = hints.join(' ').toLowerCase();
  const match = HINTS.find(([, re]) => re.test(words));
  if (match) return match[0];
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return SCENE_KEYS[hash % SCENE_KEYS.length];
}

const DIM: CSSProperties = { filter: 'brightness(var(--site-panel-dim))' };

export interface SceneTileProps extends Omit<SceneMotionProps, 'children'> {
  scene: SceneKey;
}

/**
 * One scene in a rounded gradient tile, with the shared brand motion (entrance, hover lift, drift inside a DriftGroup).
 * Give it a size and, if wanted, a tilt with classes; pass the same tilt in degrees as `tilt` so hover can straighten it.
 */
export function SceneTile({ scene, className, ...motion }: SceneTileProps) {
  return (
    <SceneMotion className={cn('aspect-square', className)} {...motion}>
      <SceneCard scene={scene} />
    </SceneMotion>
  );
}

/** The bare tile: one scene in its rounded gradient square, filling its parent. No motion. */
export function SceneCard({ scene, className }: { scene: SceneKey; className?: string }) {
  const { Scene, background } = SCENES[scene];
  return (
    <div
      className={cn('site-grain relative isolate h-full w-full overflow-hidden rounded-[22%] shadow-[0_14px_30px_-14px_rgba(26,20,96,0.5)]', className)}
      style={{ background, ...DIM }}
      aria-hidden="true"
    >
      <Scene />
    </div>
  );
}

/** Scene card set into the right of a stand-in cover (a 16:9 box with `relative`). Lifts a little when its `.group` card is hovered. */
export function CoverScene({ seed, hints }: { seed: string; hints?: readonly string[] }) {
  return (
    <SceneTile
      scene={sceneFor(seed, hints)}
      className="absolute -bottom-[9%] right-[5%] h-[90%] w-auto rotate-[4deg]"
      tilt={4}
      hover="group"
      replay={false}
    />
  );
}

/** Two or three overlapping tilted tiles, for the side of a page header or hero. */
export function SceneCluster({ scenes, className }: { scenes: SceneKey[]; className?: string }) {
  const spots: [string, number, number][] = [
    ['left-0 top-0 w-[54%] -rotate-3 z-0', -3, 8],
    ['right-0 top-[14%] w-[54%] rotate-3 z-10', 3, 12],
    ['left-[24%] bottom-0 w-[50%] -rotate-1 z-20', -1, 16],
  ];
  return (
    <DriftGroup className={cn('relative aspect-[5/4] w-full', className)} aria-hidden="true">
      {scenes.slice(0, 3).map((scene, i) => (
        <SceneTile key={`${scene}-${i}`} scene={scene} className={cn('absolute', spots[i][0])} tilt={spots[i][1]} depth={spots[i][2]} order={i} />
      ))}
    </DriftGroup>
  );
}

/** Four tiles bleeding in from the lower corners of a centred panel. Hidden on phones. Parent must be `relative`. */
export function CornerScenes({ scenes }: { scenes: [SceneKey, SceneKey, SceneKey, SceneKey] }) {
  const base = 'pointer-events-auto absolute';
  const tile = (scene: SceneKey, order: number, depth: number, className: string) => {
    const { Scene, background } = SCENES[scene];
    return (
      <SceneMotion className={cn(base, className)} order={order} depth={depth}>
        <span className="site-grain relative isolate block h-full w-full overflow-hidden rounded-[28px]" style={{ background }}>
          <Scene />
        </span>
      </SceneMotion>
    );
  };
  return (
    <DriftGroup className="pointer-events-none absolute inset-0 hidden [filter:brightness(var(--site-panel-dim))] lg:block" aria-hidden="true">
      {tile(scenes[0], 0, 8, '-left-5 bottom-10 size-48')}
      {tile(scenes[1], 1, 14, '-bottom-12 left-24 size-44')}
      {tile(scenes[2], 2, 8, '-right-5 bottom-10 size-48')}
      {tile(scenes[3], 3, 14, '-bottom-12 right-24 size-44')}
    </DriftGroup>
  );
}

type DeckSlot = 'front' | 'next' | 'prev' | 'hidden';

// Where each card sits, relative to a centred card that is 52% of the deck's width. x and y are in % of the card.
const DECK_SLOTS: Record<DeckSlot, { x: string; y: string; rotate: number; scale: number; opacity: number; zIndex: number }> = {
  front: { x: '0%', y: '15%', rotate: -2, scale: 1, opacity: 1, zIndex: 30 },
  next: { x: '44%', y: '-9%', rotate: 8, scale: 0.88, opacity: 1, zIndex: 20 },
  prev: { x: '-44%', y: '-15%', rotate: -9, scale: 0.86, opacity: 1, zIndex: 10 },
  hidden: { x: '0%', y: '-22%', rotate: 0, scale: 0.72, opacity: 0, zIndex: 0 },
};

const slotOf = (i: number, active: number, n: number): DeckSlot => {
  const s = (((i - active) % n) + n) % n;
  return s === 0 ? 'front' : s === 1 ? 'next' : s === n - 1 ? 'prev' : 'hidden';
};

const DECK_SPRING: Transition = { type: 'spring', stiffness: 170, damping: 19, mass: 0.9 };

// Each card animates to a named state. "swing-…" is the card leaving the front: it lifts and turns past its new
// angle on the way back, so the change of card reads clearly, then settles.
const deckVariants: Variants = {
  enter: (slot: DeckSlot) => {
    const { zIndex: _z, ...to } = DECK_SLOTS[slot];
    return { ...to, opacity: 0, scale: to.scale * 0.9, y: `${parseFloat(to.y) + 12}%` };
  },
  ...Object.fromEntries(
    (Object.keys(DECK_SLOTS) as DeckSlot[]).flatMap((slot) => {
      const { zIndex: _z, ...to } = DECK_SLOTS[slot];
      const turn = to.rotate < 0 ? -14 : 14;
      return [
        [slot, { ...to, transition: { ...DECK_SPRING, delay: slot === 'front' ? 0.1 : 0 } }],
        [
          `swing-${slot}`,
          {
            x: ['0%', `${parseFloat(to.x) * 1.35}%`, to.x],
            y: [DECK_SLOTS.front.y, '-26%', to.y],
            rotate: [DECK_SLOTS.front.rotate, to.rotate + turn, to.rotate],
            scale: [1, 0.94, to.scale],
            opacity: to.opacity,
            transition: { duration: 0.7, times: [0, 0.42, 1], ease: [0.32, 0.72, 0, 1] },
          },
        ],
      ];
    }),
  ),
};

interface SceneDeckProps {
  /** Three or more scenes. With more than three, the ones not near the front wait out of sight. */
  scenes: SceneKey[];
  /** Index of the scene in front. Changing it rotates the deck: the front card swings back, the next comes forward. */
  active?: number;
  className?: string;
}

/**
 * A deck of scene cards: one in front, the next one peeking out on the right, the previous one on the left.
 * Give `active` a fixed value for a still cluster. Under reduced motion the cards stay put and crossfade.
 */
export function SceneDeck({ scenes, active = 0, className }: SceneDeckProps) {
  const reduced = useReducedMotion() ?? false;
  const n = scenes.length;
  const a = ((active % n) + n) % n;
  // The front index before the last change. Kept until `active` changes again, so other re-renders do not cut a swing short.
  const memo = useRef({ a, prev: a });
  if (memo.current.a !== a) memo.current = { a, prev: memo.current.a };
  const prevA = memo.current.prev;
  const card = 'absolute left-[24%] top-[17.5%] w-[52%] aspect-square';

  if (reduced) {
    const shown: DeckSlot[] = ['prev', 'next', 'front'];
    const sceneAt = (slot: DeckSlot) => scenes[(a + (slot === 'front' ? 0 : slot === 'next' ? 1 : n - 1)) % n];
    return (
      <div className={cn('relative aspect-[5/4] w-full', className)} aria-hidden="true">
        {shown.map((slot) => {
          const s = DECK_SLOTS[slot];
          return (
            <div key={slot} className={card} style={{ zIndex: s.zIndex, transform: `translate(${s.x}, ${s.y}) rotate(${s.rotate}deg) scale(${s.scale})` }}>
              <AnimatePresence initial={false}>
                <motion.div
                  key={sceneAt(slot)}
                  className="absolute inset-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <SceneCard scene={sceneAt(slot)} />
                </motion.div>
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cn('relative aspect-[5/4] w-full', className)} aria-hidden="true">
      {scenes.map((scene, i) => {
        const slot = slotOf(i, a, n);
        const was = slotOf(i, prevA, n);
        const state = was === 'front' && slot !== 'front' ? `swing-${slot}` : slot;
        return (
          <motion.div key={`${scene}-${i}`} className={card} custom={slot} variants={deckVariants} initial="enter" animate={state} style={{ zIndex: DECK_SLOTS[slot].zIndex }}>
            <SceneCard scene={scene} />
          </motion.div>
        );
      })}
    </div>
  );
}

/**
 * The phone and tablet stand-in for CornerScenes: one small scene card above a panel's text
 * (on small screens the picture goes above the text). Hidden from desktop width, where the corner scenes show.
 */
export function PanelScene({ scene, className }: { scene: SceneKey; className?: string }) {
  return <SceneTile scene={scene} className={cn('relative mx-auto mb-8 size-24 -rotate-3 lg:hidden', className)} tilt={-3} />;
}

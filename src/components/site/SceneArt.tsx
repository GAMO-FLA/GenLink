import type { ComponentType, CSSProperties } from 'react';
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
  education: { Scene: EducationScene, background: 'linear-gradient(135deg, #ffd23f 0%, #c9e6f6 50%, #8b6bff 100%)' },
  energy: { Scene: EnergyScene, background: 'linear-gradient(215deg, #1f8fff 0%, #8fd3ff 48%, #ffe27a 100%)' },
  water: { Scene: WaterScene, background: 'linear-gradient(180deg, #8fd3ff 0%, #c4c2ff 58%, #e9e4ff 100%)' },
  health: { Scene: HealthScene, background: 'linear-gradient(200deg, #19e0c7 0%, #1f8fff 55%, #3b2bd6 100%)' },
  farming: { Scene: FarmingScene, background: 'linear-gradient(150deg, #f6e56b 0%, #9be36a 50%, #2fc98f 100%)' },
  mobileMoney: { Scene: MobileMoneyScene, background: 'linear-gradient(160deg, #cdb8ff 0%, #b9c8ff 55%, #cdf3ea 100%)' },
  logistics: { Scene: LogisticsScene, background: 'linear-gradient(160deg, #ffe27a 0%, #a8e6cf 48%, #6aa0ff 100%)' },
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
  const { Scene, background } = SCENES[scene];
  return (
    <SceneMotion className={cn('aspect-square', className)} {...motion}>
      <div
        className="site-grain relative isolate h-full w-full overflow-hidden rounded-[22%] shadow-[0_14px_30px_-14px_rgba(26,20,96,0.5)]"
        style={{ background, ...DIM }}
        aria-hidden="true"
      >
        <Scene />
      </div>
    </SceneMotion>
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
    <DriftGroup className="pointer-events-none absolute inset-0 hidden [filter:brightness(var(--site-panel-dim))] md:block" aria-hidden="true">
      {tile(scenes[0], 0, 8, '-left-5 bottom-10 size-40 lg:size-48')}
      {tile(scenes[1], 1, 14, '-bottom-12 left-16 size-36 lg:left-24 lg:size-44')}
      {tile(scenes[2], 2, 8, '-right-5 bottom-10 size-40 lg:size-48')}
      {tile(scenes[3], 3, 14, '-bottom-12 right-16 size-36 lg:right-24 lg:size-44')}
    </DriftGroup>
  );
}

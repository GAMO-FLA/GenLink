import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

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
 * Hero art: overlapping gradient tiles around the GenLink mark, with a few linked nodes.
 * Decorative only. Colours are fixed art colours and do not follow the theme.
 */
export function HeroCollage({ className }: { className?: string }) {
  return (
    <div className={cn('relative aspect-square w-full [container-type:inline-size]', className)} aria-hidden="true">
      {/* Back row */}
      <Tile box={[1, 33, 31, 27]} z={1} order={5} background="linear-gradient(160deg, #cdb8ff 0%, #e9c4f2 60%, #ffd3e2 100%)">
        <span className="absolute rounded-full bg-[#ff8a3d] shadow-[0_0_0_0.5cqw_rgba(255,255,255,0.55)]" style={dot(22, 30, 1.8)} />
        <span className="absolute rounded-full bg-[#ff8a3d] shadow-[0_0_0_0.5cqw_rgba(255,255,255,0.55)]" style={dot(40, 68, 1.8)} />
      </Tile>

      <Tile box={[13, 7, 31, 33]} z={2} order={3} background="linear-gradient(135deg, #ffc24b 0%, #ff7a59 48%, #ff4fa3 100%)">
        <span
          className="absolute rounded-full"
          style={{ ...dot(-22, 48, 30), background: 'radial-gradient(circle, rgba(255,240,170,0.95) 0%, rgba(255,240,170,0) 68%)' }}
        />
      </Tile>

      <Tile box={[58, 1, 27, 31]} z={2} order={2} background="linear-gradient(200deg, #19e0c7 0%, #1f8fff 55%, #3b2bd6 100%)">
        <span className="absolute rounded-full bg-[#fff] shadow-[0_0_3cqw_1.2cqw_rgba(255,255,255,0.55)]" style={dot(58, 22, 4.5)} />
        <span className="absolute rounded-full bg-[#fff]/70" style={dot(26, 58, 1.4)} />
        <span className="absolute rounded-full bg-[#fff]/70" style={dot(44, 74, 1.4)} />
      </Tile>

      <Tile box={[64, 25, 35, 37]} z={3} order={4} background="linear-gradient(215deg, #ff3d8b 0%, #ff8a3d 55%, #ffd23f 100%)">
        {[
          [52, 16],
          [70, 34],
          [56, 56],
          [76, 70],
        ].map(([l, t]) => (
          <span
            key={`${l}-${t}`}
            className="absolute rounded-full bg-[#2f7bff] shadow-[0_0_0_0.7cqw_rgba(185,162,255,0.85)]"
            style={dot(l, t, 2)}
          />
        ))}
      </Tile>

      <Tile box={[62, 58, 29, 29]} z={2} order={6} background="linear-gradient(180deg, #b9a2ff 0%, #e6c4f5 55%, #ffd9e6 100%)">
        <span
          className="absolute inset-x-[12%] bottom-0 h-[62%]"
          style={{
            background:
              'radial-gradient(circle at 50% 100%, #fff06a 0 26%, #ff9a3d 26% 42%, #ff4fa3 42% 58%, #7a5bff 58% 72%, transparent 72.5%)',
          }}
        />
      </Tile>

      {/* Front row */}
      <Tile box={[8, 54, 33, 33]} z={4} order={1} background="linear-gradient(150deg, #f6e56b 0%, #9be36a 50%, #2fc98f 100%)">
        <span
          className="absolute bottom-0 left-[18%] h-[70%] w-[46%] rounded-t-full"
          style={{ background: 'linear-gradient(180deg, #16d9cf 0%, #0f8f6b 100%)' }}
        />
      </Tile>

      <Tile box={[37, 63, 30, 31]} z={5} order={7} background="radial-gradient(circle at 30% 24%, #8ffcff 0%, #2f7bff 46%, #2a1f6b 100%)">
        <span className="absolute rounded-full border-[0.6cqw] border-[#fff]/80" style={dot(52, 50, 9)} />
        <span className="absolute rounded-full bg-[#fff]" style={dot(63.5, 61, 2.4)} />
      </Tile>

      {/* The mark */}
      <Tile
        box={[27, 21, 45, 47]}
        z={10}
        order={0}
        className="rounded-[4.5cqw] shadow-[0_3cqw_7cqw_-2cqw_rgba(26,20,96,0.55)]"
        background="linear-gradient(145deg, #171158 0%, #3526c9 55%, #7a55ff 100%)"
      >
        <span
          className="absolute rounded-full"
          style={{ ...dot(48, -20, 46), background: 'radial-gradient(circle, rgba(143,252,255,0.38) 0%, rgba(143,252,255,0) 65%)' }}
        />
        <span className="absolute inset-[15%] bg-[#fff]" style={MARK_MASK} />
      </Tile>

      {/* Small accents */}
      <Tile box={[41, -2.5, 13, 8]} z={1} order={8} className="rounded-[1.6cqw]" background="linear-gradient(180deg, #7eeadc 0%, #45d3c5 100%)" />
      <Tile box={[3, 15, 6.5, 6.5]} z={6} order={9} className="rounded-[1.2cqw]" background="#1f3bff">
        <span className="absolute inset-[30%] rounded-full bg-[#131619]" />
      </Tile>
      <Tile box={[0, 25, 5, 5]} z={6} order={10} className="rounded-[1cqw]" background="#1f3bff">
        <span className="absolute inset-[30%] rounded-full bg-[#131619]" />
      </Tile>
      <Tile box={[90, 5, 2.6, 9]} z={6} order={9} className="rounded-full" background="linear-gradient(180deg, #45d3c5 0%, #b9a2ff 100%)" />
      <Tile box={[95, 12, 2.6, 9]} z={6} order={10} className="rounded-full" background="linear-gradient(180deg, #b9a2ff 0%, #45d3c5 100%)" />
      <Tile
        box={[90, 84, 8, 8]}
        z={6}
        order={11}
        className="rounded-full"
        background="radial-gradient(circle, #2f7bff 0 24%, #ff8a3d 25% 46%, #ff4fa3 47% 100%)"
      />

      {/* Links between tiles */}
      <svg
        className={cn('absolute inset-0 z-20 size-full overflow-visible', ENTRANCE)}
        style={{ animationDelay: '450ms' }}
        viewBox="0 0 100 100"
        fill="none"
      >
        <g stroke="#fff" strokeWidth="0.45" strokeLinecap="round">
          <path d="M22 20 L31.5 26.5" />
          <path d="M77 12 L68 25.5" />
          <path d="M18 74 L31 64" />
          <path d="M83 78 L68.5 65" />
        </g>
        <g fill="#fff" stroke="#131619" strokeWidth="0.45">
          <circle cx="22" cy="20" r="1.5" />
          <circle cx="77" cy="12" r="1.5" />
          <circle cx="18" cy="74" r="1.5" />
          <circle cx="83" cy="78" r="1.5" />
          <circle cx="31.5" cy="26.5" r="1.1" />
          <circle cx="68" cy="25.5" r="1.1" />
          <circle cx="31" cy="64" r="1.1" />
          <circle cx="68.5" cy="65" r="1.1" />
        </g>
      </svg>
    </div>
  );
}

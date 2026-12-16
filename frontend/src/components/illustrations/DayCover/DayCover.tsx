import type { DayCover as Cover } from '@gym-log/shared';
import type { ReactNode } from 'react';

type Rect = [x: number, y: number, width: number, height: number];

const Soft = ({ d, width }: { d: string; width: number }) => (
  <path
    d={d}
    fill="none"
    stroke="var(--ink)"
    strokeOpacity={0.22}
    strokeWidth={width}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);
const Ink = ({ d, width }: { d: string; width: number }) => (
  <path
    d={d}
    fill="none"
    stroke="var(--ink)"
    strokeWidth={width}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);
const Plates = ({ rects, radius = 5 }: { rects: Rect[]; radius?: number }) => (
  <>
    {rects.map(([x, y, width, height]) => (
      <rect
        key={`${x}-${y}`}
        x={x}
        y={y}
        width={width}
        height={height}
        rx={radius}
        fill="var(--ink)"
      />
    ))}
  </>
);

// Wide pictures for the home screen and square ones for lists, drawn for docs/mockups.
const banners: Record<Cover, ReactNode> = {
  bench: (
    <>
      <Soft d="M124 46v92M226 46v92M112 138h26M212 138h26" width={9} />
      <Soft d="M152 104h46" width={20} />
      <Soft d="M175 112v26M158 138h34" width={8} />
      <Ink d="M28 56h294" width={7} />
      <Plates
        rects={[
          [50, 10, 17, 92],
          [72, 20, 14, 72],
          [91, 34, 10, 44],
          [283, 10, 17, 92],
          [264, 20, 14, 72],
          [249, 34, 10, 44],
        ]}
      />
    </>
  ),
  rack: (
    <>
      <Soft d="M112 8v132M238 8v132M112 12h126M112 110h126M98 140h30M222 140h30" width={9} />
      <Ink d="M22 52h306" width={7} />
      <Plates
        rects={[
          [44, 4, 18, 96],
          [67, 4, 18, 96],
          [90, 26, 10, 52],
          [288, 4, 18, 96],
          [265, 4, 18, 96],
          [250, 26, 10, 52],
        ]}
      />
    </>
  ),
  cable: (
    <>
      <Soft d="M60 10h230M60 10v130M290 10v130M44 140h32M274 140h32" width={9} />
      <Ink d="M175 14v46M128 72l14-12h66l14 12" width={7} />
      <Plates
        rects={[
          [84, 62, 34, 13],
          [84, 79, 34, 13],
          [84, 96, 34, 13],
          [84, 113, 34, 13],
          [232, 62, 34, 13],
          [232, 79, 34, 13],
          [232, 96, 34, 13],
          [232, 113, 34, 13],
        ]}
      />
      <Soft d="M101 14v44M249 14v44" width={5} />
      <Soft d="M152 116h46" width={18} />
      <Soft d="M175 124v16" width={8} />
    </>
  ),
};

const thumbs: Record<Cover, ReactNode> = {
  bench: (
    <>
      <Soft d="M20 38h16" width={7} />
      <Soft d="M28 41v9M22 50h12" width={4} />
      <Ink d="M5 23h46" width={3} />
      <Plates
        rects={[
          [8, 10, 5, 26],
          [15, 14, 4, 18],
          [43, 10, 5, 26],
          [37, 14, 4, 18],
        ]}
        radius={1.5}
      />
    </>
  ),
  rack: (
    <>
      <Soft d="M17 10v40M39 10v40M17 10h22M17 38h22" width={4} />
      <Ink d="M4 24h48" width={3} />
      <Plates
        rects={[
          [7, 11, 6, 26],
          [43, 11, 6, 26],
        ]}
        radius={1.5}
      />
    </>
  ),
  cable: (
    <>
      <Soft d="M10 50V8h36v42" width={4} />
      <Ink d="M28 9v9M15 25l5-7h16l5 7" width={3} />
      <Plates
        rects={[
          [20, 31, 16, 5],
          [20, 38, 16, 5],
          [20, 45, 16, 5],
        ]}
        radius={1.5}
      />
    </>
  ),
};

interface DayCoverProps {
  cover: Cover;
  /** banner: wide picture on a card; thumb: square for lists. */
  variant?: 'banner' | 'thumb';
  className?: string;
}

/** Decorative picture of a training day in the colour of that day (var(--day)). */
export function DayCover({ cover, variant = 'banner', className }: DayCoverProps) {
  const banner = variant === 'banner';
  return (
    <svg
      className={className}
      viewBox={banner ? '0 0 350 146' : '0 0 56 56'}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect x={-200} y={-200} width={750} height={550} fill="var(--day)" />
      {banner ? banners[cover] : thumbs[cover]}
    </svg>
  );
}

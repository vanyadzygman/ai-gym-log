import type { ReactNode } from 'react';

// Flat figures in a 144 × 120 box: white body, working muscles and weights in the day colour.
// The first six repeat docs/mockups, the rest are drawn in the same style.

const round = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const Limb = ({ d, w }: { d: string; w: number }) => (
  <path d={d} {...round} stroke="var(--figure)" strokeWidth={w} />
);
const Work = ({ d, w = 11 }: { d: string; w?: number }) => (
  <path d={d} {...round} stroke="var(--figure-accent)" strokeWidth={w} />
);
const Gear = ({ d, w = 5 }: { d: string; w?: number }) => (
  <path d={d} {...round} stroke="var(--figure)" strokeOpacity={0.4} strokeWidth={w} />
);
const Head = ({ x, y }: { x: number; y: number }) => (
  <circle cx={x} cy={y} r={10} fill="var(--figure)" />
);
const Disc = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <>
    <circle
      cx={x}
      cy={y}
      r={r}
      fill="var(--figure-accent)"
      stroke="var(--figure-bg)"
      strokeWidth={2}
    />
    <circle cx={x} cy={y} r={3} fill="var(--figure-bg)" />
  </>
);
const Weight = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <rect x={x} y={y} width={w} height={h} rx={3} fill="var(--figure-accent)" />
);

const standingSide = (
  <>
    <Limb d="M70 70 69 110" w={12} />
    <Limb d="M70 36v32" w={20} />
    <Head x={70} y={19} />
  </>
);

export const figures = {
  'lateral-raise': (
    <>
      <Limb d="M67 72 61 92v18M77 72l6 20v18" w={11} />
      <Limb d="M72 46v24" w={22} />
      <Limb d="M60 41 40 43 22 39M84 41l20 2 18-4" w={9.5} />
      <Work d="M62 40.5 51 42M82 40.5 93 42" w={12} />
      <Head x={72} y={20} />
      <Disc x={20} y={39} r={11} />
      <Disc x={124} y={39} r={11} />
    </>
  ),
  'shoulder-press': (
    <>
      <Gear d="M52 94h40M72 96v16M58 112h28" w={6} />
      <Limb d="M66 86 48 92v20M78 86l18 6v20" w={11} />
      <Limb d="M72 54v28" w={22} />
      <Limb d="M60 50 40 54l3-26M84 50l20 4-3-26" w={9.5} />
      <Work d="M62 49 50 51.5M82 49l12 2.5" w={12} />
      <Head x={72} y={30} />
      <Gear d="M30 20h26M88 20h26" />
      <Disc x={32} y={20} r={9} />
      <Disc x={54} y={20} r={9} />
      <Disc x={90} y={20} r={9} />
      <Disc x={112} y={20} r={9} />
    </>
  ),
  'bench-press': (
    <>
      <Gear d="M32 86h72M44 88v22M92 88v22" w={7} />
      <Limb d="M90 72l24 4v32" w={11} />
      <Limb d="M50 70h38" w={20} />
      <Limb d="M56 66 60 34" w={9.5} />
      <Work d="M54 64h18" w={10} />
      <Head x={28} y={68} />
      <Disc x={60} y={28} r={19} />
    </>
  ),
  squat: (
    <>
      <Gear d="M14 38h116" w={6} />
      <Limb d="M64 78 42 80l4 30M80 78l22 2-4 30" w={11} />
      <Limb d="M72 50v22" w={22} />
      <Limb d="M60 46 46 54l2-14M84 46l14 8-2-14" w={8.5} />
      <Work d="M60 79 46 80M84 79l14 1" w={11} />
      <Head x={72} y={24} />
      <Weight x={12} y={16} w={9} h={44} />
      <Weight x={123} y={16} w={9} h={44} />
    </>
  ),
  pulldown: (
    <>
      <Gear d="M72 0v14M26 20l12-6h68l12 6" />
      <Gear d="M50 92h44M72 94v18" w={7} />
      <Limb d="M66 84 50 90v22M78 84l16 6v22" w={11} />
      <Limb d="M72 52v26" w={22} />
      <Limb d="M60 48 42 42 34 18M84 48l18-6 8-24" w={9.5} />
      <Work d="M62 56 65 72M82 56l-3 16" w={8} />
      <Head x={72} y={30} />
    </>
  ),
  row: (
    <>
      <Gear d="M128 14v96M128 58H88" />
      <Gear d="M30 96h38M50 98v14M112 78v26" w={7} />
      <Limb d="M52 86 82 76l24 12" w={11} />
      <Limb d="M50 52v26" w={20} />
      <Limb d="M52 48 66 64l20-6" w={9.5} />
      <Work d="M45 54v18" w={9} />
      <Head x={54} y={26} />
    </>
  ),
  'incline-press': (
    <>
      <Gear d="M74 4v108" w={3} />
      <Gear d="M44 96 70 46M70 92h36M80 96v14M100 96v14" w={7} />
      <Limb d="M80 84h24l4 26" w={11} />
      <Limb d="M78 82 58 52" w={20} />
      <Limb d="M64 56 72 24" w={9.5} />
      <Work d="M65 62 71 70" w={9} />
      <Head x={48} y={38} />
      <Disc x={74} y={17} r={15} />
    </>
  ),
  'reverse-fly': (
    <>
      <Gear d="M52 94h40M72 96v16M58 112h28" w={6} />
      <Gear d="M20 36v28M124 36v28" w={6} />
      <Limb d="M66 86 48 92v20M78 86l18 6v20" w={11} />
      <Limb d="M72 54v28" w={22} />
      <Limb d="M60 50H22M84 50h38" w={9.5} />
      <Work d="M62 50H51M82 50h11" w={12} />
      <Head x={72} y={32} />
    </>
  ),
  'cable-curl': (
    <>
      <Gear d="M120 18v94M100 48l20 58" w={3} />
      {standingSide}
      <Limb d="M72 40 74 62 96 46" w={9.5} />
      <Work d="M73 44 74 58" w={10} />
      <Gear d="M98 38v16" w={6} />
    </>
  ),
  'hammer-curl': (
    <>
      {standingSide}
      <Limb d="M72 40 74 62 92 46" w={9.5} />
      <Work d="M73 44 74 58" w={10} />
      <Gear d="M92 34v24" w={4} />
      <Weight x={86} y={28} w={12} h={8} />
      <Weight x={86} y={56} w={12} h={8} />
    </>
  ),
  pushdown: (
    <>
      <Gear d="M90 4h30M106 6 94 70" w={3} />
      <Limb d="M70 70 69 110" w={12} />
      <Limb d="M68 36 70 68" w={20} />
      <Head x={68} y={19} />
      <Limb d="M70 40 72 62 92 74" w={9.5} />
      <Work d="M68 44 70 58" w={9} />
      <Gear d="M88 70l10 8" w={6} />
    </>
  ),
  'skull-crusher': (
    <>
      <Gear d="M32 86h72M44 88v22M92 88v22" w={7} />
      <Limb d="M90 72l24 4v32" w={11} />
      <Limb d="M50 70h38" w={20} />
      <Limb d="M56 64 52 34 38 44" w={9.5} />
      <Work d="M55 58 53 40" w={9} />
      <Head x={28} y={68} />
      <Disc x={36} y={46} r={10} />
    </>
  ),
  hyperextension: (
    <>
      <Gear d="M70 84 96 110h20M74 78l14-10M108 98l8-6" w={8} />
      <Limb d="M84 70 112 100" w={11} />
      <Limb d="M82 68 58 46" w={20} />
      <Limb d="M60 48 68 58 62 62" w={9} />
      <Work d="M80 64 72 57" w={10} />
      <Head x={47} y={34} />
    </>
  ),
  'calf-raise': (
    <>
      <Gear d="M48 30h40M88 30v80" w={6} />
      <Gear d="M70 108h34" w={8} />
      <Limb d="M66 68v32l10 6" w={11} />
      <Limb d="M66 34v32" w={20} />
      <Limb d="M64 38 54 30" w={9} />
      <Work d="M62 78v14" w={8} />
      <Head x={66} y={17} />
    </>
  ),
  treadmill: (
    <>
      <Gear d="M22 104h94" w={8} />
      <Gear d="M114 104 104 46H92" />
      <Limb d="M66 60 82 76 78 98M66 60 56 82 40 88" w={11} />
      <Limb d="M66 58 72 32" w={18} />
      <Limb d="M72 36 84 46 92 36M70 36 58 48 52 42" w={8.5} />
      <Work d="M68 63 79 74" w={9} />
      <Head x={75} y={16} />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type FigureName = keyof typeof figures;

/** Which figure shows which exercise of the library. Exercises without one get a muscle map. */
export const figureBySlug: Record<string, FigureName> = {
  'bench-press': 'bench-press',
  'dumbbell-bench-press': 'bench-press',
  'smith-incline-press-30': 'incline-press',
  'smith-incline-press-45': 'incline-press',
  'dumbbell-incline-press-30': 'incline-press',
  'lat-pulldown-wide': 'pulldown',
  'lat-pulldown-narrow': 'pulldown',
  'seated-cable-row': 'row',
  'one-arm-machine-row': 'row',
  'dumbbell-lateral-raise': 'lateral-raise',
  'dumbbell-shoulder-press': 'shoulder-press',
  'reverse-pec-deck': 'reverse-fly',
  'cable-curl': 'cable-curl',
  'hammer-curl': 'hammer-curl',
  'triceps-pushdown': 'pushdown',
  'skull-crusher': 'skull-crusher',
  hyperextension: 'hyperextension',
  'barbell-squat': 'squat',
  'calf-raise': 'calf-raise',
  treadmill: 'treadmill',
};

import { useId, type CSSProperties } from "react";

/**
 * 金色細線條花卉線描裝飾（作品集頁與委託單頁共用同一套）。
 *
 * 畫法邏輯（2026-12-31 依使用者回饋重繪）：
 * - 花朵有正面／3/4 側／側面等不同角度，花瓣大小寬窄、翻折方向各異，
 *   不是全都正面對稱；葉片有平展、捲曲、垂墜等角度，大小漸變。
 * - 枝條自然彎折（S 形弧線），側枝由節點以自然角度分出，
 *   花苞在枝端順切線方向；葉柄連莖、順生長方向，不飄空。
 * - 花葉可適度重疊，但線條不穿透：後層花瓣／枝條以 SVG mask
 *   擦除被前層遮住的部分，整體整潔乾淨。
 * - 手繪感：主線（枝條、分隔線）用填色路徑做出漸粗漸細
 *   （起筆細、中段粗、收筆尖），曲線帶輕微不規則擾動；
 *   花瓣脈紋、葉脈用更細的線與主輪廓拉開層次。
 */
const goldLine = "#c49a58";
const goldLineSoft = "rgba(196,154,88,0.72)";

type Pt = [number, number];

/** 手繪漸粗漸細的填色線條：沿三次貝茲取樣，寬度起細、中粗、收尖，帶輕微抖動。 */
function taperedPath(p0: Pt, p1: Pt, p2: Pt, p3: Pt, w0 = 1.2, w1 = 0.7, bulge = 0.55, seed = 1): string {
  const N = 44;
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const mt = 1 - t;
    const x = mt ** 3 * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t ** 3 * p3[0];
    const y = mt ** 3 * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t ** 3 * p3[1];
    const dx = 3 * mt * mt * (p1[0] - p0[0]) + 6 * mt * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
    const dy = 3 * mt * mt * (p1[1] - p0[1]) + 6 * mt * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const w = (w0 + (w1 - w0) * t + bulge * Math.sin(Math.PI * t)) / 2;
    const wob =
      Math.sin(t * 9 + seed * 2.3) * 0.22 * Math.sin(Math.PI * t) +
      Math.sin(t * 19 + seed) * 0.07 * Math.sin(Math.PI * t);
    const cx = x + nx * wob;
    const cy = y + ny * wob;
    left.push([cx + nx * w, cy + ny * w]);
    right.push([cx - nx * w, cy - ny * w]);
  }
  const pts = [...left, ...right.reverse()];
  return "M" + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L") + " Z";
}

function Tapered({ p, w0, w1, bulge, seed }: { p: [Pt, Pt, Pt, Pt]; w0?: number; w1?: number; bulge?: number; seed?: number }) {
  return <path d={taperedPath(p[0], p[1], p[2], p[3], w0, w1, bulge, seed)} fill={goldLine} stroke="none" />;
}

/** 湯匙形花瓣：窄基、寬圓尖，bend 為尖端翻折偏移。原點在花心，尖朝 -y。 */
function petalPath(L: number, W: number, bend = 0): string {
  return (
    `M0,0 C${-W * 0.3},${-L * 0.3} ${bend * 0.55 - W * 0.66},${-L * 0.6} ${bend - W * 0.46},${-L * 0.88} ` +
    `C${bend - W * 0.24},${-L * 1.03} ${bend + W * 0.28},${-L * 1.02} ${bend + W * 0.48},${-L * 0.85} ` +
    `C${bend * 0.55 + W * 0.64},${-L * 0.58} ${W * 0.32},${-L * 0.28} 0,0 Z`
  );
}

type PetalSpec = { angle: number; L: number; W: number; bend: number; front?: boolean };

function Petal({ angle, L, W, bend }: PetalSpec) {
  const veins = [-0.34, 0, 0.34].map(
    (t) => `M0,${-L * 0.07} Q${t * W * 0.85},${-L * 0.48} ${bend + t * W * 0.4},${-L * 0.87}`,
  );
  return (
    <g transform={`rotate(${angle})`}>
      <path d={petalPath(L, W, bend)} fill="none" />
      {veins.map((d) => (
        <path key={d} d={d} stroke={goldLineSoft} strokeWidth="0.8" fill="none" />
      ))}
    </g>
  );
}

function PetalSilhouette({ angle, L, W, bend }: PetalSpec) {
  return (
    <g transform={`rotate(${angle})`}>
      <path d={petalPath(L, W, bend)} fill="black" />
    </g>
  );
}

/** 一朵花：後層花瓣以 mask 擦除被前層遮住的線條，不穿透。 */
function Flower({ petals, stamens }: { petals: PetalSpec[]; stamens: Pt[] }) {
  const rawId = useId();
  const maskId = `gf-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const front = petals.filter((p) => p.front);
  const back = petals.filter((p) => !p.front);
  return (
    <g fill="none" stroke={goldLine} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <mask id={maskId}>
        <rect x="-90" y="-90" width="180" height="180" fill="white" />
        {front.map((p, i) => (
          <PetalSilhouette key={i} {...p} />
        ))}
      </mask>
      <g mask={`url(#${maskId})`}>
        {back.map((p, i) => (
          <Petal key={i} {...p} />
        ))}
      </g>
      {front.map((p, i) => (
        <Petal key={i} {...p} />
      ))}
      {stamens.map(([dx, dy], i) => (
        <g key={i}>
          <path d={`M0,0 Q${dx * 0.45},${dy * 0.55} ${dx},${dy}`} stroke={goldLineSoft} strokeWidth="0.85" fill="none" />
          <circle cx={dx} cy={dy} r="1.8" fill={goldLine} stroke="none" />
        </g>
      ))}
      <circle r="2.3" fill="#e88ca0" stroke="none" opacity="0.9" />
    </g>
  );
}

const FRONT_PETALS: PetalSpec[] = [
  { angle: -152, L: 38, W: 27, bend: 5 },
  { angle: -52, L: 56, W: 33, bend: -6 },
  { angle: 36, L: 52, W: 29, bend: 8 },
  { angle: -98, L: 50, W: 32, bend: -7, front: true },
  { angle: -8, L: 60, W: 34, bend: 6, front: true },
  { angle: 82, L: 52, W: 33, bend: 7, front: true },
  { angle: 140, L: 40, W: 30, bend: -6, front: true },
];
const FRONT_STAMENS: Pt[] = [
  [-16, -13],
  [-8, -18],
  [1, -20],
  [10, -17],
  [17, -11],
];

const THREE_QUARTER_PETALS: PetalSpec[] = [
  { angle: -122, L: 44, W: 28, bend: -8 },
  { angle: 24, L: 50, W: 25, bend: 10 },
  { angle: 96, L: 38, W: 25, bend: 8 },
  { angle: -74, L: 56, W: 34, bend: -9, front: true },
  { angle: -28, L: 62, W: 33, bend: 8, front: true },
  { angle: 126, L: 40, W: 31, bend: -7, front: true },
];
const THREE_QUARTER_STAMENS: Pt[] = [
  [-18, -12],
  [-10, -17],
  [-1, -19],
  [8, -16],
  [15, -10],
];

const SIDE_PETALS: PetalSpec[] = [
  { angle: -80, L: 42, W: 27, bend: -9 },
  { angle: 88, L: 38, W: 26, bend: 8 },
  { angle: 52, L: 42, W: 22, bend: 9 },
  { angle: -38, L: 50, W: 26, bend: -6, front: true },
  { angle: 8, L: 56, W: 29, bend: 6, front: true },
  { angle: 148, L: 30, W: 24, bend: -5, front: true },
];
const SIDE_STAMENS: Pt[] = [
  [-13, -16],
  [-4, -21],
  [6, -20],
  [14, -14],
];

/** 正面花（分類卡角飾等單朵使用）。 */
export function GoldFlower({ x, y, s = 1, rotate = 0 }: { x: number; y: number; s?: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <Flower petals={FRONT_PETALS} stamens={FRONT_STAMENS} />
    </g>
  );
}

/** 葉片：原點在葉柄基部（落在莖節點上），葉尖朝 +x，bend 為葉尖垂墜偏移。 */
function leafPath(L: number, W: number, bend = 0): string {
  return (
    `M10,0 C${L * 0.34},${-W} ${L * 0.74},${bend - W * 0.58} ${L},${bend} ` +
    `C${L * 0.72},${bend + W * 0.62} ${L * 0.32},${W * 0.78} 10,0 Z`
  );
}

type LeafSpec = { x: number; y: number; rotate: number; s: number; L: number; W: number; bend: number; curl?: boolean };

function Leaf({ L, W, bend, curl }: { L: number; W: number; bend: number; curl?: boolean }) {
  const veins = [`M12,0 Q${L * 0.52},${bend * 0.55 - W * 0.18} ${L - 3},${bend}`];
  for (const t of [0.36, 0.58]) {
    const x = 10 + (L - 10) * t;
    const y = bend * t * t - W * 0.08;
    veins.push(`M${x},${y} Q${x + L * 0.06},${y - W * 0.26} ${x + L * 0.1},${y - W * 0.34}`);
    veins.push(`M${x},${y} Q${x + L * 0.06},${y + W * 0.2} ${x + L * 0.09},${y + W * 0.24}`);
  }
  if (curl) veins.push(`M14,${W * 0.34} Q${L * 0.52},${bend * 0.6 + W * 0.3} ${L - 6},${bend + 2}`);
  return (
    <g fill="none" stroke={goldLine} strokeWidth="1.4" strokeLinecap="round">
      <path d="M0,0 C4,0 7,0 10,0" strokeWidth="1.15" />
      <path d={leafPath(L, W, bend)} />
      {veins.map((d) => (
        <path key={d} d={d} stroke={goldLineSoft} strokeWidth="0.75" fill="none" />
      ))}
    </g>
  );
}

function PlacedLeaf({ x, y, rotate, s, ...leaf }: LeafSpec) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <Leaf {...leaf} />
    </g>
  );
}

/** 花苞：原點在苞基部，苞尖朝 -y；放置時 rotate 對齊枝端切線。 */
function GoldBud({ x, y, rotate = 0, s = 1 }: { x: number; y: number; rotate?: number; s?: number }) {
  const L = 42;
  const W = 17;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`} fill="none" stroke={goldLine} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M0,0 C${-W * 0.62},${-L * 0.3} ${-W * 0.5},${-L * 0.78} 1,${-L} C${W * 0.62},${-L * 0.8} ${W * 0.55},${-L * 0.32} 0,0 Z`} />
      <path
        d={`M-1,-4 C${-W * 0.3},${-L * 0.42} ${-W * 0.22},${-L * 0.72} 0,${-L * 0.94} M3,-4 C${W * 0.34},${-L * 0.4} ${W * 0.3},${-L * 0.68} ${W * 0.16},${-L * 0.88}`}
        stroke={goldLineSoft}
        strokeWidth="0.8"
      />
      <path d="M0,1 C-5,-2 -8,-7 -9,-13 M0,1 C5,-2 8,-6 9,-11" stroke={goldLineSoft} strokeWidth="1" />
    </g>
  );
}

const BRANCH_LEAVES: LeafSpec[] = [
  { x: 118, y: 128, rotate: -18, s: 0.95, L: 62, W: 19, bend: -4 },
  { x: 102, y: 168, rotate: 176, s: 0.85, L: 56, W: 15, bend: -6, curl: true },
  { x: 80, y: 130, rotate: -118, s: 0.62, L: 46, W: 14, bend: -4 },
  { x: 57, y: 150, rotate: -60, s: 0.68, L: 52, W: 16, bend: 8 },
  { x: 168, y: 124, rotate: -40, s: 0.58, L: 46, W: 13, bend: -3 },
];

/**
 * 金線花卉枝條：主莖 S 形彎折接到 3/4 側主花，副莖接正面花，
 * 側枝由節點分出接花苞；葉片角度各異、葉柄連莖。
 * 枝條以 mask 擦除被葉片與花遮住的部分，線條不穿透。
 */
export function GoldFloralBranch({ style, flip = false }: { style?: CSSProperties; flip?: boolean }) {
  const rawId = useId();
  const maskId = `gf-branch-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg
      viewBox="0 0 240 200"
      aria-hidden="true"
      style={{ pointerEvents: "none", transform: flip ? "scale(-1,-1)" : undefined, ...style }}
    >
      <mask id={maskId}>
        <rect x="-20" y="-20" width="300" height="260" fill="white" />
        {BRANCH_LEAVES.map((leaf, i) => (
          <g key={i} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.rotate}) scale(${leaf.s})`}>
            <path d={leafPath(leaf.L, leaf.W, leaf.bend)} fill="black" />
          </g>
        ))}
        <g transform="translate(70 64) scale(0.7)">
          {FRONT_PETALS.map((p, i) => (
            <PetalSilhouette key={i} {...p} />
          ))}
        </g>
        <g transform="translate(178 48) rotate(-7) scale(0.84)">
          {THREE_QUARTER_PETALS.map((p, i) => (
            <PetalSilhouette key={i} {...p} />
          ))}
        </g>
      </mask>
      <g mask={`url(#${maskId})`}>
        <Tapered p={[[54, 202], [64, 176], [50, 150], [60, 124]]} w0={1.5} w1={1.1} bulge={0.5} seed={1} />
        <Tapered p={[[60, 124], [63, 108], [68, 92], [72, 78]]} w0={1.1} w1={0.65} bulge={0.35} seed={2} />
        <Tapered p={[[57, 150], [44, 132], [35, 108], [36, 82]]} w0={1.15} w1={0.8} bulge={0.4} seed={3} />
        <Tapered p={[[36, 82], [35, 68], [37, 56], [42, 46]]} w0={0.8} w1={0.55} bulge={0.3} seed={4} />
        <Tapered p={[[106, 202], [92, 178], [114, 150], [122, 128]]} w0={1.7} w1={1.25} bulge={0.6} seed={5} />
        <Tapered p={[[122, 128], [131, 113], [143, 99], [154, 86]]} w0={1.25} w1={1.0} bulge={0.45} seed={6} />
        <Tapered p={[[154, 86], [160, 80], [167, 73], [174, 66]]} w0={1.0} w1={0.6} bulge={0.35} seed={17} />
        <Tapered p={[[120, 127], [146, 120], [172, 130], [192, 118]]} w0={1.15} w1={0.8} bulge={0.4} seed={7} />
        <Tapered p={[[192, 118], [202, 112], [208, 106], [212, 98]]} w0={0.8} w1={0.55} bulge={0.3} seed={8} />
        <Tapered p={[[112, 160], [98, 153], [86, 143], [80, 130]]} w0={1.0} w1={0.55} bulge={0.35} seed={9} />
      </g>
      {BRANCH_LEAVES.map((leaf, i) => (
        <PlacedLeaf key={i} {...leaf} />
      ))}
      <GoldBud x={42} y={46} rotate={-16} s={0.8} />
      <GoldBud x={212} y={98} rotate={40} s={0.88} />
      <g transform="translate(70 64) scale(0.7)">
        <Flower petals={FRONT_PETALS} stamens={FRONT_STAMENS} />
      </g>
      <g transform="translate(178 48) rotate(-7) scale(0.84)">
        <Flower petals={THREE_QUARTER_PETALS} stamens={THREE_QUARTER_STAMENS} />
      </g>
    </svg>
  );
}

/** 小枝圖騰（80×80）：彎莖接側面花，一對角度不同的葉＋側枝花苞。 */
export function GoldSprig({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true" style={{ pointerEvents: "none", ...style }}>
      <Tapered p={[[32, 80], [36, 67], [44, 54], [50, 42]]} w0={1.6} w1={0.7} bulge={0.45} seed={11} />
      <Tapered p={[[37, 67], [29, 63], [23, 57], [20, 50]]} w0={1.05} w1={0.55} bulge={0.3} seed={12} />
      <PlacedLeaf x={37} y={67} rotate={198} s={0.52} L={54} W={14} bend={-5} curl />
      <PlacedLeaf x={41} y={59} rotate={-14} s={0.48} L={46} W={13} bend={-3} />
      <GoldBud x={20} y={50} rotate={-22} s={0.52} />
      <g transform="translate(50 38) rotate(-9) scale(0.62)">
        <Flower petals={SIDE_PETALS} stamens={SIDE_STAMENS} />
      </g>
    </svg>
  );
}

/** 名片式分隔線：手繪漸細金線＋中央側面小花，兩側花苞由分枝托起。 */
export function FloralDivider({ light = false }: { light?: boolean }) {
  void light;
  return (
    <svg viewBox="0 0 280 44" aria-hidden="true" style={{ width: 250, maxWidth: "76%", display: "block", margin: "12px auto 0" }}>
      <Tapered p={[[6, 26], [42, 21], [80, 21], [110, 24]]} w0={0.7} w1={1.25} bulge={0.35} seed={13} />
      <Tapered p={[[170, 24], [200, 21], [238, 21], [274, 26]]} w0={1.25} w1={0.7} bulge={0.35} seed={14} />
      <circle cx="6" cy="26" r="2" fill={goldLine} />
      <circle cx="274" cy="26" r="2" fill={goldLine} />
      <Tapered p={[[102, 23], [98, 18], [95, 14], [94, 10]]} w0={1.0} w1={0.5} bulge={0.25} seed={15} />
      <Tapered p={[[178, 23], [182, 18], [185, 14], [186, 10]]} w0={1.0} w1={0.5} bulge={0.25} seed={16} />
      <GoldBud x={94} y={10} rotate={-32} s={0.44} />
      <GoldBud x={186} y={10} rotate={32} s={0.44} />
      <g transform="translate(140 32) rotate(-9) scale(0.5)">
        <Flower petals={SIDE_PETALS} stamens={SIDE_STAMENS} />
      </g>
    </svg>
  );
}

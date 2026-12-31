import { createContext, useContext, useId, type CSSProperties, type ReactNode } from "react";

/**
 * 金色細線條花卉線描裝飾（作品集頁與委託單頁共用同一套）。
 *
 * 畫法邏輯（2026-12-31 依使用者回饋重繪）：
 * - 花朵有正面／3/4 側／側面等不同角度，花瓣大小寬窄、翻折方向各異，
 *   不是全都正面對稱；葉片有平展、捲曲、垂墜等角度，大小漸變。
 * - 枝條自然彎折（S 形弧線），側枝由節點以自然角度分出，
 *   花苞在枝端順切線方向；每片葉的葉柄基部座標都落在莖的路徑上，
 *   順生長方向，不飄空。莖一路延伸到花心／苞基，再以 mask 擦除
 *   被花瓣、葉片、苞身遮住的部分，所以莖會在遮擋邊緣乾淨地消失，
 *   不會在花／葉旁留空隙，也不會有線條穿透重疊處。
 * - 圖騰內部分層遮擋：後層（莖、後排葉）以 SVG mask 擦除被前層
 *   （前排葉、花苞、花）遮住的線條，整體整潔乾淨。
 * - 手繪感：主線（枝條、分隔線）用填色路徑做出漸粗漸細
 *   （起筆細、中段粗、收筆尖），曲線帶輕微不規則擾動；
 *   花瓣脈紋、葉脈用更細的線與主輪廓拉開層次。
 */
/*
 * 淡金燙金色調（2026-12-31 使用者回饋：原本偏黃，改淡金＋燙金效果）：
 * 主線用淡金→香檳金→亮金箔高光→淡金的斜向漸層，帶金箔光澤感；
 * 中段高光不過亮，深綠底與淺底都清楚不刺眼。脈紋用同色系半透明。
 * 每個圖騰 SVG 自帶一份漸層定義（id 以 useId 區分，多實例不衝突），
 * 透過 context 把漸層 paint 傳給內部元件；單朵花被外部 SVG 直接
 * 使用時退回同色系實色淡金。
 */
const goldLine = "#c2a15e";
const goldLineSoft = "rgba(194,161,94,0.66)";

type GoldPaint = { main: string; soft: string };
const GoldPaintContext = createContext<GoldPaint>({ main: goldLine, soft: goldLineSoft });

function useGoldPaint(): GoldPaint {
  return useContext(GoldPaintContext);
}

/** 燙金漸層定義＋context：包住圖騰內容，讓所有線條共用同一份金箔漸層。 */
function GoldFoil({ w, h, children }: { w: number; h: number; children: ReactNode }) {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const mainId = `gf-foil-${rawId}`;
  const softId = `gf-foil-soft-${rawId}`;
  return (
    <GoldPaintContext.Provider value={{ main: `url(#${mainId})`, soft: `url(#${softId})` }}>
      <defs>
        <linearGradient id={mainId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={w} y2={h}>
          <stop offset="0%" stopColor="#b28c4e" />
          <stop offset="32%" stopColor="#dcbf85" />
          <stop offset="52%" stopColor="#f2e0b0" />
          <stop offset="72%" stopColor="#c8a45f" />
          <stop offset="100%" stopColor="#e3cb95" />
        </linearGradient>
        <linearGradient id={softId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={w} y2={h}>
          <stop offset="0%" stopColor="#b28c4e" stopOpacity="0.62" />
          <stop offset="50%" stopColor="#e8d09c" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#c8a45f" stopOpacity="0.62" />
        </linearGradient>
      </defs>
      {children}
    </GoldPaintContext.Provider>
  );
}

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
  const paint = useGoldPaint();
  return <path d={taperedPath(p[0], p[1], p[2], p[3], w0, w1, bulge, seed)} fill={paint.main} stroke="none" />;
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
  const paint = useGoldPaint();
  const veins = [-0.34, 0, 0.34].map(
    (t) => `M0,${-L * 0.07} Q${t * W * 0.85},${-L * 0.48} ${bend + t * W * 0.4},${-L * 0.87}`,
  );
  return (
    <g transform={`rotate(${angle})`}>
      <path d={petalPath(L, W, bend)} fill="none" />
      {veins.map((d) => (
        <path key={d} d={d} stroke={paint.soft} strokeWidth="0.8" fill="none" />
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
  const paint = useGoldPaint();
  const rawId = useId();
  const maskId = `gf-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const front = petals.filter((p) => p.front);
  const back = petals.filter((p) => !p.front);
  return (
    <g fill="none" stroke={paint.main} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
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
          <path d={`M0,0 Q${dx * 0.45},${dy * 0.55} ${dx},${dy}`} stroke={paint.soft} strokeWidth="0.85" fill="none" />
          <circle cx={dx} cy={dy} r="1.8" fill={paint.main} stroke="none" />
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
  const paint = useGoldPaint();
  // 葉脈全部收在葉面內：側脈短而貼近中脈，捲曲折線沿葉面內側走，
  // 不超出葉緣（2026-12-31 使用者指出葉脈跑掉、葉下有不明弧線）。
  const veins = [`M12,0 Q${L * 0.52},${bend * 0.5 - W * 0.12} ${L - 4},${bend * 0.92}`];
  for (const t of [0.34, 0.55]) {
    const x = 10 + (L - 10) * t;
    const y = bend * t * 0.8 - W * 0.05;
    veins.push(`M${x},${y} Q${x + L * 0.045},${y - W * 0.15} ${x + L * 0.07},${y - W * 0.2}`);
    veins.push(`M${x},${y} Q${x + L * 0.045},${y + W * 0.12} ${x + L * 0.065},${y + W * 0.16}`);
  }
  if (curl) veins.push(`M16,${W * 0.16} Q${L * 0.5},${bend * 0.55 + W * 0.22} ${L - 12},${bend * 0.85 + W * 0.05}`);
  return (
    <g fill="none" stroke={paint.main} strokeWidth="1.4" strokeLinecap="round">
      {/* 葉柄：由莖節點（原點）連到葉片基部，確保葉子黏在枝條上 */}
      <path d="M0,0 C3.5,-0.4 7,-0.2 10,0" strokeWidth="1.25" />
      <path d={leafPath(L, W, bend)} />
      {veins.map((d) => (
        <path key={d} d={d} stroke={paint.soft} strokeWidth="0.75" fill="none" />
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

function LeafSilhouette({ x, y, rotate, s, L, W, bend }: LeafSpec) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <path d={leafPath(L, W, bend)} fill="black" />
    </g>
  );
}

/** 花苞：原點在苞基部，苞尖朝 -y；放置時 rotate 對齊枝端切線。 */
const BUD_L = 42;
const BUD_W = 17;
const budPath = `M0,0 C${-BUD_W * 0.62},${-BUD_L * 0.3} ${-BUD_W * 0.5},${-BUD_L * 0.78} 1,${-BUD_L} C${BUD_W * 0.62},${-BUD_L * 0.8} ${BUD_W * 0.55},${-BUD_L * 0.32} 0,0 Z`;

type BudSpec = { x: number; y: number; rotate?: number; s?: number };

function GoldBud({ x, y, rotate = 0, s = 1 }: BudSpec) {
  const paint = useGoldPaint();
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`} fill="none" stroke={paint.main} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={budPath} />
      <path
        d={`M-1,-4 C${-BUD_W * 0.3},${-BUD_L * 0.42} ${-BUD_W * 0.22},${-BUD_L * 0.72} 0,${-BUD_L * 0.94} M3,-4 C${BUD_W * 0.34},${-BUD_L * 0.4} ${BUD_W * 0.3},${-BUD_L * 0.68} ${BUD_W * 0.16},${-BUD_L * 0.88}`}
        stroke={paint.soft}
        strokeWidth="0.8"
      />
      <path d="M0,1 C-5,-2 -8,-7 -9,-13 M0,1 C5,-2 8,-6 9,-11" stroke={paint.soft} strokeWidth="1" />
    </g>
  );
}

function BudSilhouette({ x, y, rotate = 0, s = 1 }: BudSpec) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <path d={budPath} fill="black" />
    </g>
  );
}

type FlowerSpec = { x: number; y: number; rotate?: number; s: number; petals: PetalSpec[]; stamens: Pt[] };

function PlacedFlower({ x, y, rotate = 0, s, petals, stamens }: FlowerSpec) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <Flower petals={petals} stamens={stamens} />
    </g>
  );
}

function FlowerSilhouette({ x, y, rotate = 0, s, petals }: FlowerSpec) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      {petals.map((p, i) => (
        <PetalSilhouette key={i} {...p} />
      ))}
    </g>
  );
}

/**
 * 分層遮擋：layers 由後到前，每一層以 mask 擦除被其後所有前層
 * （葉片／花苞／花朵的剪影）遮住的線條，線條不穿透。
 */
function Layered({
  bounds,
  layers,
}: {
  bounds: [number, number, number, number];
  layers: Array<{ content: ReactNode; silhouette?: ReactNode }>;
}) {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <>
      {layers.map((layer, i) => {
        const occluders = layers.slice(i + 1).filter((l) => l.silhouette);
        if (occluders.length === 0) return <g key={i}>{layer.content}</g>;
        const maskId = `gf-layer-${rawId}-${i}`;
        return (
          <g key={i}>
            <mask id={maskId}>
              <rect x={bounds[0]} y={bounds[1]} width={bounds[2]} height={bounds[3]} fill="white" />
              {occluders.map((l, j) => (
                <g key={j}>{l.silhouette}</g>
              ))}
            </mask>
            <g mask={`url(#${maskId})`}>{layer.content}</g>
          </g>
        );
      })}
    </>
  );
}

/*
 * 枝條圖騰幾何（viewBox 240×200）：
 * - 主莖 M：(104,206)→(124,140)→(164,86)→花心 (180,50)
 * - 副莖 L：(52,206)→(56,136)→(68,78)→花心 (70,58)
 * - 側枝 S：由 M 節點 (124,140) 分出 → 苞基 (214,104)
 * - 小枝 T：由 L 節點 (56,136) 分出 → 苞基 (34,84)
 * 葉柄基部座標皆取自上述貝茲曲線上的點，確保落在莖上。
 */
const BRANCH_STEMS: Array<{ p: [Pt, Pt, Pt, Pt]; w0: number; w1: number; bulge: number; seed: number }> = [
  { p: [[52, 206], [58, 182], [50, 158], [56, 136]], w0: 1.5, w1: 1.1, bulge: 0.5, seed: 1 },
  { p: [[56, 136], [60, 118], [66, 98], [68, 78]], w0: 1.1, w1: 0.8, bulge: 0.35, seed: 2 },
  { p: [[68, 78], [69, 70], [70, 64], [70, 58]], w0: 0.8, w1: 0.55, bulge: 0.25, seed: 3 },
  { p: [[56, 136], [46, 124], [38, 108], [36, 94]], w0: 1.05, w1: 0.75, bulge: 0.35, seed: 4 },
  { p: [[36, 94], [35, 90], [34, 87], [34, 84]], w0: 0.75, w1: 0.5, bulge: 0.25, seed: 5 },
  { p: [[104, 206], [96, 182], [112, 160], [124, 140]], w0: 1.7, w1: 1.25, bulge: 0.6, seed: 6 },
  { p: [[124, 140], [134, 122], [150, 104], [164, 86]], w0: 1.25, w1: 0.95, bulge: 0.45, seed: 7 },
  { p: [[164, 86], [172, 74], [178, 62], [180, 50]], w0: 0.95, w1: 0.55, bulge: 0.3, seed: 8 },
  { p: [[124, 140], [148, 132], [176, 136], [196, 122]], w0: 1.15, w1: 0.85, bulge: 0.4, seed: 9 },
  { p: [[196, 122], [204, 117], [210, 111], [214, 104]], w0: 0.85, w1: 0.5, bulge: 0.28, seed: 10 },
];

/** 葉片由後到前排列；(x,y) 為葉柄基部，皆落在莖路徑上。 */
const BRANCH_LEAVES: LeafSpec[] = [
  // 主莖上段左垂葉，基部在 M2 中點 (142.5,113)
  { x: 142.5, y: 113, rotate: 158, s: 0.55, L: 42, W: 14, bend: 10, curl: true },
  // 小枝 T 節點左上葉，基部在 L 節點 (56,136)
  { x: 56, y: 136, rotate: -122, s: 0.6, L: 44, W: 14, bend: -4 },
  // 副莖右上葉，基部在 L2 中點 (62.8,107.8)，葉尖伸到正面花下
  { x: 62.8, y: 107.8, rotate: -32, s: 0.62, L: 46, W: 15, bend: -3 },
  // 主莖下段左展葉，基部在 M1 中點 (106.5,171.5)
  { x: 106.5, y: 171.5, rotate: -168, s: 0.85, L: 50, W: 16, bend: 6, curl: true },
  // 主莖節點右展大葉，基部在 M/S 分叉節點 (124,140)
  { x: 124, y: 140, rotate: -24, s: 0.95, L: 58, W: 18, bend: -4 },
  // 側枝 S 小葉，基部在 S1 上 (179.7,129.6)
  { x: 179.7, y: 129.6, rotate: -46, s: 0.52, L: 40, W: 13, bend: -3 },
];

const BRANCH_BUDS: BudSpec[] = [
  { x: 34, y: 84, rotate: -14, s: 0.8 },
  { x: 214, y: 104, rotate: 48, s: 0.88 },
];

const BRANCH_FLOWERS: FlowerSpec[] = [
  { x: 70, y: 58, s: 0.68, petals: FRONT_PETALS, stamens: FRONT_STAMENS },
  { x: 180, y: 50, rotate: -7, s: 0.82, petals: THREE_QUARTER_PETALS, stamens: THREE_QUARTER_STAMENS },
];

/**
 * 金線花卉枝條：主莖 S 形彎折接到 3/4 側主花，副莖接正面花，
 * 側枝由節點分出接花苞；葉片角度各異、葉柄連莖。
 */
export function GoldFloralBranch({ style, flip = false }: { style?: CSSProperties; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 240 200"
      aria-hidden="true"
      style={{ pointerEvents: "none", transform: flip ? "scale(-1,-1)" : undefined, ...style }}
    >
      <GoldFoil w={240} h={200}>
      <Layered
        bounds={[-30, -30, 320, 280]}
        layers={[
          {
            content: BRANCH_STEMS.map((stem, i) => <Tapered key={i} {...stem} />),
          },
          ...BRANCH_LEAVES.map((leaf) => ({
            content: <PlacedLeaf {...leaf} />,
            silhouette: <LeafSilhouette {...leaf} />,
          })),
          ...BRANCH_BUDS.map((bud) => ({
            content: <GoldBud {...bud} />,
            silhouette: <BudSilhouette {...bud} />,
          })),
          ...BRANCH_FLOWERS.map((flower) => ({
            content: <PlacedFlower {...flower} />,
            silhouette: <FlowerSilhouette {...flower} />,
          })),
        ]}
      />
      </GoldFoil>
    </svg>
  );
}

/*
 * Hero 右側枝條（viewBox 240×380，2026-12-31 依使用者確認的示意圖拉高比例）：
 * 主枝由右上彎曲下行、佔畫面高度大部分——上端節點 (178,54) 伸出一片
 * 朝左大葉，沿右側接到中右側面花 (192,166)，主枝續往下到節點
 * (172,252) 分枝接下方 3/4 側花 (100,238)，再到交會點 (166,292)
 * 分出垂苞與左下垂葉，主枝收尖於右下 (208,380)。整體靠右三分之一，
 * 不壓左側文字。葉柄基部皆落在莖節點或貝茲曲線上的點；
 * 分層遮擋、線條不穿透，葉脈收在葉面內。
 */
const HERO_STEMS: Array<{ p: [Pt, Pt, Pt, Pt]; w0: number; w1: number; bulge: number; seed: number }> = [
  // 主枝上段：右上入畫面，彎到上端葉節點
  { p: [[202, -8], [194, 14], [185, 35], [178, 54]], w0: 1.0, w1: 1.25, bulge: 0.4, seed: 21 },
  // 主枝中段：沿右側下行到側面花分枝節點
  { p: [[178, 54], [192, 76], [196, 100], [190, 122]], w0: 1.25, w1: 1.05, bulge: 0.42, seed: 22 },
  // 側面花花莖：節點往下接到花心（被花瓣遮擋擦除）
  { p: [[190, 122], [194, 138], [193, 152], [192, 166]], w0: 0.95, w1: 0.55, bulge: 0.3, seed: 23 },
  // 主枝下段：節點續往下到下方花分枝節點
  { p: [[190, 122], [182, 168], [172, 212], [172, 252]], w0: 1.05, w1: 0.9, bulge: 0.38, seed: 24 },
  { p: [[172, 252], [168, 270], [166, 281], [166, 292]], w0: 0.9, w1: 0.75, bulge: 0.3, seed: 25 },
  // 下方 3/4 花花枝：節點往左接到花心
  { p: [[172, 252], [148, 240], [124, 236], [100, 238]], w0: 0.85, w1: 0.5, bulge: 0.3, seed: 26 },
  // 主枝收尾：交會點彎向右下收尖
  { p: [[166, 292], [188, 316], [202, 346], [206, 380]], w0: 0.8, w1: 0.35, bulge: 0.3, seed: 27 },
  // 垂苞分枝：交會點往左下到苞基
  { p: [[166, 292], [152, 306], [139, 315], [130, 326]], w0: 0.72, w1: 0.45, bulge: 0.26, seed: 28 },
  // 左下垂葉分枝：交會點往左下到葉柄基部
  { p: [[166, 292], [124, 301], [96, 307], [76, 318]], w0: 0.72, w1: 0.45, bulge: 0.26, seed: 29 },
];

const HERO_LEAVES: LeafSpec[] = [
  // 上端朝左大葉，基部在主枝節點 (178,54)
  { x: 178, y: 54, rotate: -172, s: 1.3, L: 60, W: 20, bend: 6 },
  // 主枝上段右展小葉，基部在中段曲線中點 (190,89)
  { x: 190, y: 89, rotate: -42, s: 0.55, L: 42, W: 13, bend: -3 },
  // 主枝下段左垂葉，基部在下段曲線中點 (180,190)
  { x: 180, y: 190, rotate: 170, s: 0.82, L: 48, W: 15, bend: 7, curl: true },
  // 下方花分枝節點小垂葉，基部在節點 (172,252)
  { x: 172, y: 252, rotate: 152, s: 0.62, L: 44, W: 14, bend: 6 },
  // 左下垂葉，基部在垂葉分枝末端 (76,318)
  { x: 76, y: 318, rotate: 122, s: 1.12, L: 54, W: 18, bend: 5 },
];

const HERO_BUD: BudSpec = { x: 130, y: 326, rotate: 168, s: 0.85 };

const HERO_FLOWERS: FlowerSpec[] = [
  { x: 192, y: 166, rotate: 14, s: 0.95, petals: SIDE_PETALS, stamens: SIDE_STAMENS },
  { x: 100, y: 238, rotate: -22, s: 1.0, petals: THREE_QUARTER_PETALS, stamens: THREE_QUARTER_STAMENS },
];

/** Hero／委託單 header／區塊右上枝條：示意圖比例的高挑淡金燙金線描版。 */
export function GoldHeroBranch({ style, className }: { style?: CSSProperties; className?: string }) {
  return (
    <svg viewBox="0 0 240 380" aria-hidden="true" className={className} style={{ pointerEvents: "none", ...style }}>
      <GoldFoil w={240} h={380}>
        <Layered
          bounds={[-30, -30, 320, 460]}
          layers={[
            { content: HERO_STEMS.map((stem, i) => <Tapered key={i} {...stem} />) },
            ...HERO_LEAVES.map((leaf) => ({
              content: <PlacedLeaf {...leaf} />,
              silhouette: <LeafSilhouette {...leaf} />,
            })),
            { content: <GoldBud {...HERO_BUD} />, silhouette: <BudSilhouette {...HERO_BUD} /> },
            ...HERO_FLOWERS.map((flower) => ({
              content: <PlacedFlower {...flower} />,
              silhouette: <FlowerSilhouette {...flower} />,
            })),
          ]}
        />
      </GoldFoil>
    </svg>
  );
}

/*
 * 小枝圖騰幾何（viewBox 80×80）：
 * - 主莖：(30,82)→(50,44)→花心 (54,32)
 * - 側枝：由節點 (38.5,62.2) 分出 → 苞基 (20,47)
 * - 左葉基部在節點 (38.5,62.2)，右葉基部在主莖上 (44.1,53)
 */
const SPRIG_STEMS: Array<{ p: [Pt, Pt, Pt, Pt]; w0: number; w1: number; bulge: number; seed: number }> = [
  { p: [[30, 82], [34, 68], [42, 56], [50, 44]], w0: 1.6, w1: 0.9, bulge: 0.45, seed: 11 },
  { p: [[50, 44], [52, 39], [53, 35], [54, 32]], w0: 0.9, w1: 0.5, bulge: 0.25, seed: 12 },
  { p: [[38.5, 62.2], [30, 58], [24, 52], [20, 47]], w0: 1.0, w1: 0.5, bulge: 0.3, seed: 13 },
];

const SPRIG_LEAVES: LeafSpec[] = [
  { x: 38.5, y: 62.2, rotate: -172, s: 0.48, L: 50, W: 14, bend: 5, curl: true },
  { x: 44.1, y: 53, rotate: -16, s: 0.44, L: 42, W: 13, bend: -3 },
];

const SPRIG_BUD: BudSpec = { x: 20, y: 47, rotate: -34, s: 0.5 };
const SPRIG_FLOWER: FlowerSpec = { x: 54, y: 32, rotate: -9, s: 0.52, petals: SIDE_PETALS, stamens: SIDE_STAMENS };

/** 小枝圖騰（80×80）：彎莖接側面花，一對角度不同的葉＋側枝花苞。 */
export function GoldSprig({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true" style={{ pointerEvents: "none", ...style }}>
      <GoldFoil w={80} h={80}>
      <Layered
        bounds={[-20, -20, 130, 130]}
        layers={[
          { content: SPRIG_STEMS.map((stem, i) => <Tapered key={i} {...stem} />) },
          ...SPRIG_LEAVES.map((leaf) => ({
            content: <PlacedLeaf {...leaf} />,
            silhouette: <LeafSilhouette {...leaf} />,
          })),
          { content: <GoldBud {...SPRIG_BUD} />, silhouette: <BudSilhouette {...SPRIG_BUD} /> },
          { content: <PlacedFlower {...SPRIG_FLOWER} />, silhouette: <FlowerSilhouette {...SPRIG_FLOWER} /> },
        ]}
      />
      </GoldFoil>
    </svg>
  );
}

/*
 * 名片式分隔線：還原 PR #10–#18 的原版（使用者指定，2026-12-31）。
 * 直金線內側端各臥一枚小花苞貼著線（苞尖落在金線上、苞基朝中央
 * 微垂），中央一朵正面五瓣小花，外側端點金點。
 * 花苞與小花用原版路徑，不套用新版圖騰元件，避免幾何跑掉。
 */
function DividerBud({ x, y, rotate, s }: { x: number; y: number; rotate: number; s: number }) {
  const paint = useGoldPaint();
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`} fill="none" stroke={paint.main} strokeWidth="1.4">
      <path d="M0,0 C-8,-10 -9,-26 0,-38 C9,-26 8,-10 0,0 Z" fill="rgba(255,251,240,0.05)" />
      <path d="M0,-3 C-2,-14 -2,-26 0,-35 M0,-3 C3,-13 4,-24 3,-33 M0,-3 C-4,-12 -5,-22 -4,-31" stroke={paint.soft} strokeWidth="0.8" />
      {/* 苞基不加萼片弧線：使用者指出葉片下方弧線多餘（2026-12-31） */}
    </g>
  );
}

function DividerFlower({ x, y, s }: { x: number; y: number; s: number }) {
  const paint = useGoldPaint();
  const petal = "M0,0 C-16,-8 -22,-30 -13,-46 C-6,-58 6,-58 13,-46 C22,-30 16,-8 0,0 Z";
  const veins = [
    "M0,-4 C-4,-18 -6,-34 -4,-50",
    "M0,-4 C0,-20 0,-38 0,-54",
    "M0,-4 C4,-18 6,-34 4,-50",
    "M0,-4 C-8,-14 -13,-28 -13,-42",
    "M0,-4 C8,-14 13,-28 13,-42",
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={paint.main} strokeWidth="1.5">
      {[0, 72, 144, 216, 288].map((r) => (
        <g key={r} transform={`rotate(${r})`}>
          <path d={petal} fill="rgba(255,251,240,0.05)" />
          {veins.map((v) => (
            <path key={v} d={v} stroke={paint.soft} strokeWidth="0.8" />
          ))}
        </g>
      ))}
      {[-14, -7, 0, 7, 14].map((dx, i) => (
        <g key={dx}>
          <path d={`M0,0 Q${dx * 0.5},${-8 - (i % 2) * 3} ${dx},${-13 - (i % 2) * 4}`} stroke={paint.soft} strokeWidth="0.9" />
          <circle cx={dx} cy={-14 - (i % 2) * 4} r="1.7" fill={paint.main} stroke="none" />
        </g>
      ))}
      <circle r="2.4" fill="#e88ca0" stroke="none" opacity="0.9" />
    </g>
  );
}

function DividerLine({ light }: { light: boolean }) {
  const paint = useGoldPaint();
  return (
    <g opacity={light ? 0.95 : 0.9}>
      {/* 直線在小苞尖端處斷開（左苞尖約 (97.6,23)、右苞尖約 (182.4,23)），
          不穿透臥在線端的小苞（2026-12-31 使用者圈出修正） */}
      <path d="M6,24 H97 M183,24 H274" stroke={paint.main} strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <circle cx="6" cy="24" r="2" fill={paint.main} />
      <circle cx="274" cy="24" r="2" fill={paint.main} />
    </g>
  );
}

export function FloralDivider({ light = false }: { light?: boolean }) {
  return (
    <svg viewBox="0 0 280 44" aria-hidden="true" style={{ width: 250, maxWidth: "76%", display: "block", margin: "12px auto 0" }}>
      <GoldFoil w={280} h={44}>
        <DividerLine light={light} />
        <DividerBud x={112} y={30} rotate={-64} s={0.42} />
        <DividerBud x={168} y={30} rotate={64} s={0.42} />
        <DividerFlower x={140} y={26} s={0.34} />
      </GoldFoil>
    </svg>
  );
}

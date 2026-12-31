import type { CSSProperties } from "react";

/** 金色細線條花卉線描裝飾，與作品集頁同一套 SVG 風格（複製共用，不改作品集頁）。 */
const goldLine = "#c49a58";
const goldLineSoft = "rgba(196,154,88,0.75)";

/** 一朵金線大花：五片帶細密脈紋的花瓣＋點狀花蕊，中心留一點九重葛粉。 */
function GoldFlower({ x, y, s = 1, rotate = 0 }: { x: number; y: number; s?: number; rotate?: number }) {
  const petal = "M0,0 C-16,-8 -22,-30 -13,-46 C-6,-58 6,-58 13,-46 C22,-30 16,-8 0,0 Z";
  const veins = [
    "M0,-4 C-4,-18 -6,-34 -4,-50",
    "M0,-4 C0,-20 0,-38 0,-54",
    "M0,-4 C4,-18 6,-34 4,-50",
    "M0,-4 C-8,-14 -13,-28 -13,-42",
    "M0,-4 C8,-14 13,-28 13,-42",
  ];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`} fill="none" stroke={goldLine} strokeWidth="1.5">
      {[0, 72, 144, 216, 288].map((r) => (
        <g key={r} transform={`rotate(${r})`}>
          <path d={petal} fill="rgba(255,251,240,0.05)" />
          {veins.map((v) => (
            <path key={v} d={v} stroke={goldLineSoft} strokeWidth="0.8" />
          ))}
        </g>
      ))}
      {[-14, -7, 0, 7, 14].map((dx, i) => (
        <g key={dx}>
          <path d={`M0,0 Q${dx * 0.5},${-8 - (i % 2) * 3} ${dx},${-13 - (i % 2) * 4}`} stroke={goldLineSoft} strokeWidth="0.9" />
          <circle cx={dx} cy={-14 - (i % 2) * 4} r="1.7" fill={goldLine} stroke="none" />
        </g>
      ))}
      <circle r="2.4" fill="#e88ca0" stroke="none" opacity="0.9" />
    </g>
  );
}

/** 金線花苞：細長苞片帶脈紋。 */
function GoldBud({ x, y, rotate = 0, s = 1 }: { x: number; y: number; rotate?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`} fill="none" stroke={goldLine} strokeWidth="1.4">
      <path d="M0,0 C-8,-10 -9,-26 0,-38 C9,-26 8,-10 0,0 Z" fill="rgba(255,251,240,0.05)" />
      <path d="M0,-3 C-2,-14 -2,-26 0,-35 M0,-3 C3,-13 4,-24 3,-33 M0,-3 C-4,-12 -5,-22 -4,-31" stroke={goldLineSoft} strokeWidth="0.8" />
      <path d="M-6,-2 C-3,3 3,3 6,-2" stroke={goldLineSoft} strokeWidth="1" />
    </g>
  );
}

/** 金線葉片：外框＋葉脈。 */
function GoldLeaf({ x, y, rotate = 0, s = 1 }: { x: number; y: number; rotate?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`} fill="none" stroke={goldLine} strokeWidth="1.3">
      <path d="M0,0 C16,-14 38,-18 54,-12 C46,4 24,12 0,0 Z" fill="rgba(255,251,240,0.04)" />
      <path d="M3,-1 C18,-6 36,-10 50,-11" stroke={goldLineSoft} strokeWidth="0.9" />
      <path d="M14,-4 L18,-11 M26,-7 L31,-13 M38,-9 L43,-14" stroke={goldLineSoft} strokeWidth="0.7" />
    </g>
  );
}

/** 金線花卉枝條：細長花莖串起大花、花苞與葉，作 hero 對角與區塊角飾。 */
export function GoldFloralBranch({ style, flip = false }: { style?: CSSProperties; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 240 200"
      aria-hidden="true"
      style={{ pointerEvents: "none", transform: flip ? "scale(-1,-1)" : undefined, ...style }}
    >
      <g fill="none" stroke={goldLine} strokeWidth="1.6" strokeLinecap="round">
        <path d="M30,196 C44,150 58,116 84,84" />
        <path d="M84,84 C110,58 142,42 178,34" />
        <path d="M58,124 C84,112 112,110 140,118" stroke={goldLineSoft} strokeWidth="1.2" />
        <path d="M44,158 C66,150 88,152 106,164" stroke={goldLineSoft} strokeWidth="1.2" />
        <path d="M120,58 C138,44 156,34 176,30" stroke={goldLineSoft} strokeWidth="1.1" />
      </g>
      <GoldLeaf x={40} y={166} rotate={-32} s={0.9} />
      <GoldLeaf x={70} y={112} rotate={26} s={0.8} />
      <GoldLeaf x={126} y={112} rotate={-14} s={0.7} />
      <GoldBud x={142} y={118} rotate={38} s={0.85} />
      <GoldBud x={108} y={164} rotate={52} s={0.75} />
      <GoldBud x={196} y={52} rotate={24} s={0.9} />
      <GoldFlower x={86} y={82} s={0.72} rotate={-12} />
      <GoldFlower x={182} y={34} s={0.9} rotate={10} />
    </svg>
  );
}

/** 名片式分隔線：細金線＋中央小花線描，兩側小花苞。 */
export function FloralDivider({ light = false }: { light?: boolean }) {
  const line = light ? "rgba(212,163,89,0.85)" : "rgba(196,154,88,0.8)";
  return (
    <svg viewBox="0 0 280 44" aria-hidden="true" style={{ width: 250, maxWidth: "76%", display: "block", margin: "12px auto 0" }}>
      <path d="M6,24 H104 M176,24 H274" stroke={line} strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="6" cy="24" r="2" fill={line} />
      <circle cx="274" cy="24" r="2" fill={line} />
      <GoldBud x={112} y={30} rotate={-64} s={0.42} />
      <GoldBud x={168} y={30} rotate={64} s={0.42} />
      <GoldFlower x={140} y={26} s={0.34} />
    </svg>
  );
}

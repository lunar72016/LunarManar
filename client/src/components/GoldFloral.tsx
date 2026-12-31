import type { CSSProperties } from "react";

/**
 * 金色細線條花卉線描裝飾（作品集頁與委託單頁共用同一套）。
 *
 * 生長邏輯（2026-12-31 依使用者指正重繪）：
 * - 花瓣彼此不重疊：五片花瓣各自收在 72° 扇形內，線條不穿透相鄰花瓣。
 * - 兩朵花彼此不重疊；花莖只接到花瓣邊緣，不穿進花面。
 * - 葉片以葉柄連在莖的節點上，葉尖順著枝條生長方向向外，
 *   互生／對生有規律，不飄在空中、方向不雜亂。
 * - 花苞只長在側枝末端，苞尖方向與側枝末端切線一致。
 */
const goldLine = "#c49a58";
const goldLineSoft = "rgba(196,154,88,0.75)";

/** 一朵金線花：五片不重疊的花瓣（細脈紋）＋點狀花蕊，中心一點九重葛粉。 */
export function GoldFlower({ x, y, s = 1, rotate = 0 }: { x: number; y: number; s?: number; rotate?: number }) {
  // 花瓣半寬收在扇形內：最寬處約 ±13（距中心約 25），夾角約 28° < 36°，不與鄰瓣交疊。
  const petal = "M0,0 C-10,-5 -16,-22 -11,-38 C-7,-50 7,-50 11,-38 C16,-22 10,-5 0,0 Z";
  const veins = [
    "M0,-4 C-4,-16 -5,-30 -4,-44",
    "M0,-4 C0,-18 0,-32 0,-46",
    "M0,-4 C4,-16 5,-30 4,-44",
    "M0,-4 C-7,-12 -10,-24 -9,-36",
    "M0,-4 C7,-12 10,-24 9,-36",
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
      {[-12, -6, 0, 6, 12].map((dx, i) => (
        <g key={dx}>
          <path d={`M0,0 Q${dx * 0.5},${-7 - (i % 2) * 3} ${dx},${-12 - (i % 2) * 4}`} stroke={goldLineSoft} strokeWidth="0.9" />
          <circle cx={dx} cy={-13 - (i % 2) * 4} r="1.7" fill={goldLine} stroke="none" />
        </g>
      ))}
      <circle r="2.4" fill="#e88ca0" stroke="none" opacity="0.9" />
    </g>
  );
}

/** 金線花苞：原點在苞基部，苞尖朝 -y；放置時 rotate 對齊側枝末端切線。 */
function GoldBud({ x, y, rotate = 0, s = 1 }: { x: number; y: number; rotate?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`} fill="none" stroke={goldLine} strokeWidth="1.4">
      <path d="M0,0 C-7,-9 -8,-24 0,-36 C8,-24 7,-9 0,0 Z" fill="rgba(255,251,240,0.05)" />
      <path
        d="M0,-3 C-2,-13 -2,-24 0,-33 M0,-3 C3,-12 3,-22 2,-31 M0,-3 C-4,-11 -4,-20 -3,-29"
        stroke={goldLineSoft}
        strokeWidth="0.8"
      />
      {/* 萼片：由苞基部沿苞身兩側上包，連著苞基不懸空 */}
      <path d="M0,0 Q-6,-3 -7,-10 M0,0 Q6,-3 7,-10" stroke={goldLineSoft} strokeWidth="1" />
    </g>
  );
}

/**
 * 金線葉片：原點在葉柄基部（須落在莖的節點上），葉柄連到葉身，
 * 葉尖朝 +x；放置時 rotate 讓葉尖順枝條生長方向向外。
 */
function GoldLeaf({ x, y, rotate = 0, s = 1 }: { x: number; y: number; rotate?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`} fill="none" stroke={goldLine} strokeWidth="1.3">
      <path d="M0,0 L10,0" strokeWidth="1.2" />
      <path d="M10,0 C20,-13 40,-18 58,-11 C50,3 28,10 10,0 Z" fill="rgba(255,251,240,0.04)" />
      <path d="M12,-1 C26,-6 42,-9 54,-11" stroke={goldLineSoft} strokeWidth="0.9" />
      <path
        d="M22,-4 L27,-11 M34,-7 L40,-13 M45,-9 L50,-14 M22,-3 L26,3 M34,-6 L39,1 M45,-8 L49,-3"
        stroke={goldLineSoft}
        strokeWidth="0.7"
      />
    </g>
  );
}

/**
 * 金線花卉枝條：主莖由左下往右上生長，末端接到主花花瓣邊緣；
 * 側枝由主莖節點分出，分別接到小花下緣與花苞基部；
 * 葉片互生於主莖節點，葉柄連莖、葉尖向外朝生長方向。
 * 兩朵花與花苞、葉片互不重疊。
 */
export function GoldFloralBranch({ style, flip = false }: { style?: CSSProperties; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 240 200"
      aria-hidden="true"
      style={{ pointerEvents: "none", transform: flip ? "scale(-1,-1)" : undefined, ...style }}
    >
      <g fill="none" stroke={goldLine} strokeLinecap="round">
        {/* 主莖：末端 (144,61) 正接主花左下花瓣尖 */}
        <path d="M24,202 C34,158 82,102 144,61" strokeWidth="1.6" />
        {/* 側枝一：主莖節點 (56.7,138.5) 分出，末端接左上花苞基部 */}
        <path d="M56.7,138.5 C44,128 32,118 24,108" strokeWidth="1.2" />
        {/* 側枝二：主莖節點 (97.1,95.4) 分出，末端接小花下緣花瓣尖 */}
        <path d="M97.1,95.4 C94,88 92,82 92,76" strokeWidth="1.2" />
        {/* 側枝三：主莖節點 (113.4,81.6) 分出，先垂後揚，末端切線朝右上接花苞 */}
        <path d="M113.4,81.6 C122,100 130,116 142,112" strokeWidth="1.2" />
      </g>
      {/* 葉片互生：下節點朝左上、上節點朝右，葉柄基部都在主莖上 */}
      <GoldLeaf x={37.6} y={167.5} rotate={-165} s={0.62} />
      <GoldLeaf x={75.3} y={116.8} rotate={-12} s={0.75} />
      <GoldBud x={24} y={108} rotate={-32} s={0.8} />
      <GoldBud x={142} y={112} rotate={45} s={0.8} />
      <GoldFlower x={92} y={52} s={0.52} rotate={36} />
      <GoldFlower x={176} y={42} s={0.78} rotate={25} />
    </svg>
  );
}

/**
 * 小枝圖騰（80×80）：直莖末端接花下緣花瓣尖，
 * 一對對生葉以葉柄連在莖節點上，葉尖左右向外朝上。
 */
export function GoldSprig({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true" style={{ pointerEvents: "none", ...style }}>
      <path d="M40,80 C40,72 40,65 40,58" fill="none" stroke={goldLine} strokeWidth="1.6" strokeLinecap="round" />
      <GoldLeaf x={40} y={68} rotate={-160} s={0.42} />
      <GoldLeaf x={40} y={68} rotate={-20} s={0.42} />
      <GoldFlower x={40} y={34} s={0.5} rotate={36} />
    </svg>
  );
}

/** 名片式分隔線：細金線＋中央小花，兩側小花苞由金線分枝托起。 */
export function FloralDivider({ light = false }: { light?: boolean }) {
  const line = light ? "rgba(212,163,89,0.85)" : "rgba(196,154,88,0.8)";
  return (
    <svg viewBox="0 0 280 44" aria-hidden="true" style={{ width: 250, maxWidth: "76%", display: "block", margin: "12px auto 0" }}>
      <path d="M6,22 H118 M162,22 H274" stroke={line} strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="6" cy="22" r="2" fill={line} />
      <circle cx="274" cy="22" r="2" fill={line} />
      {/* 花苞側枝：由金線分出，末端接苞基部，苞尖朝外上方 */}
      <path d="M112,22 C108,19 105,16 104,14 M168,22 C172,19 175,16 176,14" fill="none" stroke={line} strokeWidth="1.1" strokeLinecap="round" />
      <GoldBud x={104} y={14} rotate={-40} s={0.38} />
      <GoldBud x={176} y={14} rotate={40} s={0.38} />
      <GoldFlower x={140} y={22} s={0.3} rotate={36} />
    </svg>
  );
}

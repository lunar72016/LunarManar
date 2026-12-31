import { AtSign, ChevronLeft, ChevronRight, EyeOff, Facebook, Mail, MessageCircle, MoonStar, Palette, X, Youtube } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  PortfolioArtwork,
  portfolioArtworks,
  portfolioAvatarUrl,
  portfolioCategories,
  portfolioHeroUrl,
  portfolioPricing,
  portfolioPricingNotes,
  portfolioSettings,
} from "@/lib/portfolio";

const pine = "var(--hui-pine)";
const gold = "var(--hui-gold)";
const cloud = "var(--hui-cloud)";
const snow = "var(--hui-snow)";
const graphite = "var(--hui-graphite)";

// 分類封面等一般圖片排隊限流、失敗自動重試，避免整頁同時大量請求。
// 燈箱大圖是使用者正在等的圖，不排隊（priority 直接載入），另有預載與固定舞台，
// 切換時保留上一張直到新圖就緒，不跳回「載入中」。
const MAX_CONCURRENT_IMAGE_LOADS = 4;
const MAX_IMAGE_RETRIES = 6;
const IMAGE_LOAD_TIMEOUT_MS = 20_000;

type ImageSlotWaiter = { grant: () => void; priority: boolean };
let activeImageLoads = 0;
const imageLoadQueue: ImageSlotWaiter[] = [];

function pumpImageLoadQueue() {
  while (activeImageLoads < MAX_CONCURRENT_IMAGE_LOADS && imageLoadQueue.length > 0) {
    const priorityIndex = imageLoadQueue.findIndex((w) => w.priority);
    const [waiter] = imageLoadQueue.splice(priorityIndex >= 0 ? priorityIndex : 0, 1);
    activeImageLoads += 1;
    waiter.grant();
  }
}

function acquireImageSlot(priority: boolean) {
  let waiter: ImageSlotWaiter | null = null;
  let granted = false;
  let released = false;
  const promise = new Promise<void>((resolve) => {
    waiter = {
      priority,
      grant: () => {
        granted = true;
        resolve();
      },
    };
    imageLoadQueue.push(waiter);
    pumpImageLoadQueue();
  });
  return {
    promise,
    cancel() {
      if (waiter && !granted) {
        const index = imageLoadQueue.indexOf(waiter);
        if (index >= 0) imageLoadQueue.splice(index, 1);
      }
    },
    release() {
      if (granted && !released) {
        released = true;
        activeImageLoads -= 1;
        pumpImageLoadQueue();
      }
    },
  };
}

// 指數退避＋隨機抖動，避免所有失敗的圖片在同一時間一起重試、再次塞爆服務。
const retryDelayMs = (retry: number) =>
  Math.min(800 * 2 ** (retry - 1), 8_000) + Math.random() * 600;

// 重試時加 cache-busting 參數，避免瀏覽器快取到失敗的回應。
const withRetryParam = (src: string, retry: number) =>
  `${src}${src.includes("?") ? "&" : "?"}retry=${retry}-${Date.now().toString(36)}`;

function SafeImage({
  src,
  alt,
  className,
  style,
  width,
  height,
  priority = false,
  hideStatusText = false,
}: {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  width?: number;
  height?: number;
  /** 燈箱大圖用：插隊優先載入，且載入中佔位要有基本尺寸。 */
  priority?: boolean;
  /** 敏感內容遮罩下不顯示載入/中斷文字，避免與遮罩文字重疊。 */
  hideStatusText?: boolean;
}) {
  const [currentSrc, setCurrentSrc] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const placeholderRef = useRef<HTMLDivElement | null>(null);
  const settleRef = useRef<((ok: boolean) => void) | null>(null);

  useEffect(() => {
    let cancelled = false;
    let observer: IntersectionObserver | null = null;
    let slot: ReturnType<typeof acquireImageSlot> | null = null;
    let delayTimer: ReturnType<typeof setTimeout> | null = null;
    let delayResolve: (() => void) | null = null;

    setFailed(false);
    setLoaded(false);
    setCurrentSrc(null);

    (async () => {
      // 接近畫面才排隊載入，避免整頁圖片一次全部請求。
      await new Promise<void>((resolve) => {
        const el = placeholderRef.current;
        if (priority || !el || typeof IntersectionObserver === "undefined") {
          resolve();
          return;
        }
        observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              observer?.disconnect();
              resolve();
            }
          },
          { rootMargin: "400px" },
        );
        observer.observe(el);
      });
      if (cancelled) return;

      for (let attempt = 0; attempt <= MAX_IMAGE_RETRIES; attempt += 1) {
        if (attempt > 0) {
          await new Promise<void>((resolve) => {
            delayResolve = resolve;
            delayTimer = setTimeout(resolve, retryDelayMs(attempt));
          });
          delayTimer = null;
          delayResolve = null;
          if (cancelled) return;
        }

        // priority（燈箱等使用者正在等的圖）不排隊，直接載入；
        // 一般圖片才排隊限流。
        if (!priority) {
          slot = acquireImageSlot(false);
          await slot.promise;
          if (cancelled) {
            slot.release();
            return;
          }
        }

        const ok = await new Promise<boolean>((resolve) => {
          let done = false;
          const finish = (value: boolean) => {
            if (!done) {
              done = true;
              clearTimeout(timeout);
              resolve(value);
            }
          };
          // 請求卡住也要算失敗並重試，不要一直佔著載入名額。
          const timeout = setTimeout(() => finish(false), IMAGE_LOAD_TIMEOUT_MS);
          settleRef.current = finish;
          setCurrentSrc(attempt === 0 ? src : withRetryParam(src, attempt));
        });
        settleRef.current = null;
        slot?.release();
        slot = null;
        if (cancelled) return;
        if (ok) return;
        setLoaded(false);
      }
      if (!cancelled) setFailed(true);
    })();

    return () => {
      cancelled = true;
      observer?.disconnect();
      if (delayTimer) clearTimeout(delayTimer);
      delayResolve?.();
      settleRef.current?.(false);
      slot?.cancel();
      slot?.release();
    };
  }, [src, priority, reloadKey]);

  if (failed) {
    return (
      <div
        className={className}
        style={{
          ...style,
          background: snow,
          color: graphite,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          fontSize: 13,
          textAlign: "center",
          cursor: "pointer",
          ...(priority ? { minWidth: "min(70vw, 480px)", minHeight: 320 } : null),
        }}
        aria-label={alt}
        onClick={(e) => {
          e.stopPropagation();
          setFailed(false);
          setCurrentSrc(null);
          setReloadKey((key) => key + 1);
        }}
      >
        {!hideStatusText && (
          <>
            圖片載入中斷
            <span style={{ fontSize: 12, opacity: 0.75 }}>點按重新載入</span>
          </>
        )}
      </div>
    );
  }

  return (
    <>
      <div
        ref={placeholderRef}
        aria-hidden="true"
        style={{
          // 燈箱大圖還沒開始載入時佔位要在版面內撐出尺寸；其餘情況覆蓋在圖片區域上。
          ...(priority && currentSrc === null
            ? { width: "min(70vw, 480px)", aspectRatio: width && height ? `${width} / ${height}` : "4 / 3", maxHeight: "82vh" }
            : { position: "absolute", inset: 0 }),
          background: snow,
          color: graphite,
          display: loaded ? "none" : "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 13,
          borderRadius: style?.borderRadius,
        }}
      >
        {hideStatusText ? null : "圖片載入中…"}
      </div>
      {currentSrc !== null && (
        <img
          src={currentSrc}
          alt={alt}
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          width={width}
          height={height}
          className={className}
          style={{ ...style, visibility: loaded ? "visible" : "hidden" }}
          onLoad={(e) => {
            // 逾時後才載完的舊請求不要誤判成這一次重試成功。
            if (e.currentTarget.getAttribute("src") !== currentSrc) return;
            setLoaded(true);
            settleRef.current?.(true);
          }}
          onError={(e) => {
            if (e.currentTarget.getAttribute("src") !== currentSrc) return;
            settleRef.current?.(false);
          }}
        />
      )}
    </>
  );
}


// ---- 燈箱預載與固定舞台 ----

// 預載過的網址記下來，避免 hover/點開重複發請求；Cloudinary 網址本身可被瀏覽器快取，
// 不加 cache-busting，預載與燈箱實際載入用同一個網址才會命中快取。
const preloadedUrls = new Set<string>();
function preloadImage(src: string) {
  if (preloadedUrls.has(src)) return;
  preloadedUrls.add(src);
  const img = new Image();
  (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = "high";
  img.src = src;
}

/** 預載某分類全部作品的燈箱大圖（目前每分類 2 張），點開/切換即可立即顯示。 */
function preloadCategoryArtworks(categoryId: number) {
  for (const a of portfolioArtworks) {
    if (a.categoryId === categoryId) preloadImage(a.imageUrl);
  }
}

/**
 * 燈箱固定尺寸舞台：同分類作品全部疊在同一舞台預載（縮圖先到先顯示、大圖到再淡入），
 * 切換時保留上一張畫面直到新圖就緒才淡入，不跳回「載入中」、容器尺寸不變不跳動。
 * 「載入中」只在首次開啟且第一張圖還沒到時出現。
 */
function LightboxStage({
  artworks,
  active,
  revealed,
  onReveal,
  categoryLabel,
}: {
  artworks: PortfolioArtwork[];
  active: PortfolioArtwork;
  revealed: Set<number>;
  onReveal: (id: number) => void;
  categoryLabel: string;
}) {
  const [readyIds, setReadyIds] = useState<Set<number>>(new Set());
  const [largeLoadedIds, setLargeLoadedIds] = useState<Set<number>>(new Set());
  const [displayedId, setDisplayedId] = useState(active.id);
  const [retries, setRetries] = useState<Record<number, number>>({});

  const markReady = (id: number) =>
    setReadyIds((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  const markLargeLoaded = (id: number) => {
    markReady(id);
    setLargeLoadedIds((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  };

  // 新圖就緒（縮圖或大圖任一到）才把畫面切過去；未就緒前維持上一張。
  useEffect(() => {
    if (readyIds.has(active.id)) setDisplayedId(active.id);
  }, [active.id, readyIds]);

  const activeHidden = active.isSensitive && !revealed.has(active.id);
  const showPlaceholder = !readyIds.has(displayedId);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "min(840px, calc(100dvh - 128px))",
        minHeight: 300,
        overflow: "hidden",
        borderRadius: 16,
      }}
    >
      {artworks.map((a) => {
        const hidden = a.isSensitive && !revealed.has(a.id);
        const retry = retries[a.id] ?? 0;
        const imgStyle: React.CSSProperties = {
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "contain",
          display: "block",
        };
        return (
          <div
            key={a.id}
            aria-hidden={a.id !== displayedId}
            style={{
              position: "absolute",
              inset: 0,
              opacity: a.id === displayedId && readyIds.has(a.id) ? 1 : 0,
              transition: "opacity 0.25s ease",
              filter: hidden ? "blur(26px)" : undefined,
              pointerEvents: "none",
            }}
          >
            {/* 縮圖（w_640）先顯示，大圖載好再淡入覆蓋，體感立即有圖。 */}
            <img
              src={a.thumbUrl}
              alt=""
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              decoding="async"
              style={imgStyle}
              ref={(el) => {
                if (el?.complete && el.naturalWidth > 0) markReady(a.id);
              }}
              onLoad={() => markReady(a.id)}
            />
            <img
              src={retry === 0 ? a.imageUrl : withRetryParam(a.imageUrl, retry)}
              alt={a.title || categoryLabel}
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              decoding="async"
              fetchPriority={a.id === active.id ? "high" : "auto"}
              style={{
                ...imgStyle,
                opacity: largeLoadedIds.has(a.id) ? 1 : 0,
                transition: "opacity 0.25s ease",
              }}
              ref={(el) => {
                if (el?.complete && el.naturalWidth > 0) markLargeLoaded(a.id);
              }}
              onLoad={() => markLargeLoaded(a.id)}
              onError={() => {
                if (retry < 2) {
                  setRetries((prev) => ({ ...prev, [a.id]: retry + 1 }));
                }
              }}
            />
          </div>
        );
      })}
      {showPlaceholder && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: cloud,
            opacity: 0.85,
            fontSize: 14,
            letterSpacing: "0.08em",
          }}
        >
          圖片載入中…
        </div>
      )}
      {activeHidden && displayedId === active.id && readyIds.has(active.id) && (
        <button
          onClick={() => onReveal(active.id)}
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            background: "none",
            border: "none",
            color: cloud,
            fontWeight: 600,
            fontSize: 15,
            textShadow: "0 1px 10px rgba(23,40,31,0.9)",
            cursor: "pointer",
          }}
        >
          <EyeOff size={24} />
          敏感內容
          <span style={{ fontSize: 12, fontWeight: 500 }}>點按顯示</span>
        </button>
      )}
    </div>
  );
}

// ---- 裝飾元件：金色細線條花卉線描（大花瓣細脈紋、細莖、花苞、點狀花蕊）----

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
function GoldFloralBranch({ style, flip = false }: { style?: React.CSSProperties; flip?: boolean }) {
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
function FloralDivider({ light = false }: { light?: boolean }) {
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

function HeartChevron() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: 18, height: 18, display: "block", margin: "10px auto" }}>
      <path d="M12,20 C6,15.5 3,12.4 3,8.9 C3,6 5.2,4 7.8,4 C9.5,4 11.1,5 12,6.4 C12.9,5 14.5,4 16.2,4 C18.8,4 21,6 21,8.9 C21,12.4 18,15.5 12,20 Z" fill="none" stroke="#c49a58" strokeWidth="1.6" /><circle cx="12" cy="11" r="1.6" fill="#e88ca0" />
    </svg>
  );
}

function SectionHeading({ title, sub }: { title: string; sub?: string }) {
  return (
    <div style={{ textAlign: "center", position: "relative" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
        <svg viewBox="0 0 80 80" aria-hidden="true" style={{ width: 40, height: 40 }}>
          <GoldFlower x={40} y={42} s={0.5} rotate={-8} />
          <GoldLeaf x={8} y={66} rotate={-24} s={0.5} />
        </svg>
        <h2 className="font-display" style={{ fontSize: 34, fontWeight: 600, margin: 0, letterSpacing: "0.06em" }}>{title}</h2>
        <svg viewBox="0 0 80 80" aria-hidden="true" style={{ width: 40, height: 40, transform: "scaleX(-1)" }}>
          <GoldFlower x={40} y={42} s={0.5} rotate={-8} />
          <GoldLeaf x={8} y={66} rotate={-24} s={0.5} />
        </svg>
      </div>
      {sub && <p style={{ color: graphite, marginTop: 8 }}>{sub}</p>}
      <FloralDivider />
    </div>
  );
}

/** 須知文字重點詞粗體：只標記現有文字中的關鍵詞，不改內容。 */
const emphasisKeywords = [
  "未成年者請由監護人協助委託",
  "支付訂金視為同意流程並建立契約",
  "不能進行二次創作或重繪修改",
  "【定價】扣除【訂金】",
  "JPG檔（有電子水印）",
  "2～15 個工作日",
  "簽名或浮水印",
  "不將作品轉售",
  "自行負擔手續費",
  "無簽名版本",
  "不可公開作品",
  "R15、R18",
  "*1.5～*5",
  "*1.5～*3",
  "個人收藏",
  "一切權利",
  "未經同意",
  "標明繪師",
  "商業行為",
  "不予退還",
  "額外費用",
  "大幅改動會酌量加價",
  "依服飾設定及動作複雜度加價",
  "背景及光影另外計價",
  "精緻度",
  "服裝複雜度",
  "人體範圍",
  "填寫委託單",
  "預估價格",
  "免費修改",
  "不提供修改",
  "定價",
  "PNG大圖",
  "已成年",
  "50%",
  "急單",
  "轉售",
];

function EmphasizedText({ text }: { text: string }) {
  const pattern = new RegExp(
    `(${emphasisKeywords.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
    "g",
  );
  return (
    <>
      {text.split(pattern).map((part, i) =>
        emphasisKeywords.includes(part) ? (
          <strong key={i} style={{ fontWeight: 700, color: pine }}>{part}</strong>
        ) : (
          part
        ),
      )}
    </>
  );
}

/**
 * 須知條列排版（hanging indent）：• 固定在最左側，換行文字對齊 • 後的文字起點，
 * 不會跑到 • 底下。原文以「・」開頭的行是條列項；注意事項每行都分項；
 * 非條列行（小標題、括號補充）維持段落呈現。文字內容不改，只分項與排版。
 */
function TermsText({ text, bulletAllLines = false }: { text: string; bulletAllLines?: boolean }) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const blocks: Array<{ type: "heading" | "bullet" | "note"; text: string }> = lines.map((line) => {
    if (line.startsWith("・")) return { type: "bullet", text: line.slice(1).trim() };
    if (bulletAllLines) return { type: "bullet", text: line };
    if (line.startsWith("（")) return { type: "note", text: line };
    return { type: "heading", text: line };
  });
  return (
    <div style={{ lineHeight: 1.85 }}>
      {blocks.map((block, i) => {
        if (block.type === "heading") {
          return (
            <p key={i} style={{ margin: i === 0 ? "0 0 8px" : "16px 0 8px", fontWeight: 600 }}>
              <EmphasizedText text={block.text} />
            </p>
          );
        }
        if (block.type === "note") {
          return (
            <p key={i} style={{ margin: "6px 0 0", paddingLeft: "1.35em", color: graphite, fontSize: 14 }}>
              <EmphasizedText text={block.text} />
            </p>
          );
        }
        return (
          <div
            key={i}
            style={{
              display: "grid",
              gridTemplateColumns: "1em 1fr",
              columnGap: "0.35em",
              marginTop: i === 0 ? 0 : 8,
            }}
          >
            <span aria-hidden="true" style={{ color: "#c49a58", fontWeight: 700, lineHeight: 1.85 }}>•</span>
            <span>
              <EmphasizedText text={block.text} />
            </span>
          </div>
        );
      })}
    </div>
  );
}

const marbleSage =
  "linear-gradient(135deg, rgba(255,255,255,0.55), rgba(255,255,255,0) 42%), repeating-linear-gradient(115deg, rgba(92,138,109,0.10) 0 2px, transparent 2px 90px), repeating-linear-gradient(24deg, rgba(212,163,89,0.10) 0 1px, transparent 1px 130px), linear-gradient(160deg, #e7efe4, #dfe9dc 55%, #eef3ea)";
const marbleCream =
  "linear-gradient(140deg, rgba(255,255,255,0.7), rgba(255,255,255,0) 45%), repeating-linear-gradient(118deg, rgba(92,138,109,0.09) 0 2px, transparent 2px 100px), repeating-linear-gradient(28deg, rgba(212,163,89,0.12) 0 1px, transparent 1px 140px), linear-gradient(165deg, #faf6ea, #f3ecdb 55%, #f8f3e6)";
const marblePine =
  "radial-gradient(ellipse 70% 55% at 85% 0%, rgba(127,174,139,0.35), transparent 60%), repeating-linear-gradient(118deg, rgba(212,163,89,0.07) 0 2px, transparent 2px 110px), linear-gradient(155deg, #274636, #1f382c 55%, #182c22)";
const cardRadius = 20;
const cardBorder = "1px solid rgba(212,163,89,0.45)";


export default function PortfolioPage() {
  const [lightbox, setLightbox] = useState<PortfolioArtwork | null>(null);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());

  useEffect(() => {
    const previous = document.title;
    document.title = "柳慕縈｜插畫設計";
    return () => {
      document.title = previous;
    };
  }, []);

  const counts = useMemo(() => {
    const map = new Map<number, number>();
    for (const a of portfolioArtworks) map.set(a.categoryId, (map.get(a.categoryId) ?? 0) + 1);
    return map;
  }, []);

  const categoryName = (id: number) => portfolioCategories.find((c) => c.id === id)?.name ?? "";

  // 點分類卡直接開燈箱大圖，從該分類第一張開始；每次開啟重置敏感顯示，
  // 確保特殊需求一開啟仍是模糊、需點按才顯示。
  const openCategory = (id: number) => {
    const first = portfolioArtworks.find((a) => a.categoryId === id);
    if (!first) return;
    preloadCategoryArtworks(id);
    setRevealed(new Set());
    setLightbox(first);
  };

  // 燈箱切換範圍是目前作品所屬分類的全部作品。
  const lightboxArtworks = useMemo(
    () => (lightbox ? portfolioArtworks.filter((a) => a.categoryId === lightbox.categoryId) : []),
    [lightbox],
  );

  const reveal = (id: number) => setRevealed((prev) => new Set(prev).add(id));

  // 燈箱在目前分類內循環切換；箭頭、鍵盤、左右滑動共用。
  const lightboxIndex = lightbox ? lightboxArtworks.findIndex((a) => a.id === lightbox.id) : -1;
  const navigateLightbox = (dir: 1 | -1) => {
    if (!lightbox || lightboxArtworks.length < 2) return;
    const next = lightboxArtworks[(lightboxIndex + dir + lightboxArtworks.length) % lightboxArtworks.length];
    setLightbox(next);
  };
  const swipeStartRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") navigateLightbox(1);
      if (e.key === "ArrowLeft") navigateLightbox(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightbox, lightboxArtworks]);

  const terms: Array<[string, string]> = [
    ["委託流程", portfolioSettings.processText],
    ["授權說明", portfolioSettings.licenseText],
    ["付款方式", portfolioSettings.paymentText],
    ["注意事項", portfolioSettings.notesText],
  ];

  const processSteps = portfolioSettings.processText.split("\n\n").map((block) => {
    const [title, ...rest] = block.split("\n");
    return { title, body: rest.join("\n") };
  });
  const otherTerms = terms.filter(([title]) => title !== "委託流程");

  return (
    <div style={{ background: cloud, color: pine, minHeight: "100vh" }}>
      <style>{`
        .pf-hero-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(24px,5vw,52px);align-items:center;position:relative;z-index:1}
        .pf-hero-visual{position:relative;width:min(430px,100%);margin:0 auto}
        .pf-lift{transition:transform .25s ease,box-shadow .25s ease}
        .pf-lift:hover{transform:translateY(-3px);box-shadow:0 14px 30px rgba(31,56,44,.16)}
        @media (max-width:820px){
          .pf-hero-grid{grid-template-columns:1fr}
          .pf-hero-visual{width:min(380px,92%)}
          /* 手機版 hero 按鈕：整組置中填滿（hero 內距留邊，不貼邊），三顆等寬等高並排、文字不換行 */
          .pf-hero-actions{width:100%;justify-content:center;flex-wrap:nowrap!important;gap:8px!important;align-items:stretch}
          .pf-hero-actions a{flex:1 1 0;min-width:0;display:inline-flex;align-items:center;justify-content:center;text-align:center;white-space:nowrap;font-size:clamp(13px,4vw,15px);line-height:1.2;padding:9px 4px!important;box-sizing:border-box}
        }
      `}</style>
      <div className="container" style={{ paddingTop: 20, paddingBottom: 56 }}>
        {/* Hero */}
        <header
          style={{
            background: marblePine,
            color: cloud,
            borderRadius: 36,
            padding: "26px clamp(20px, 5vw, 52px) 44px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <GoldFloralBranch style={{ position: "absolute", top: -18, right: -24, width: 300, opacity: 0.9 }} />
          <GoldFloralBranch flip style={{ position: "absolute", bottom: -30, left: -30, width: 260, opacity: 0.55 }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", position: "relative", zIndex: 2 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
              <MoonStar size={20} style={{ color: gold }} />
              {portfolioSettings.artistName}
            </div>
          </div>

          <div className="pf-hero-grid" style={{ marginTop: 30 }}>
            <div>
              <p className="font-display" style={{ color: gold, letterSpacing: "0.28em", margin: 0, fontSize: 15 }}>Welcome</p>
              <h1 className="font-display" style={{ fontSize: "clamp(38px, 6.5vw, 60px)", fontWeight: 600, margin: "8px 0 4px", letterSpacing: "0.04em" }}>
                {portfolioSettings.statusText}
              </h1>
              <div style={{ marginTop: 18, maxWidth: 380 }}>
                <div className="font-display" style={{ fontSize: 22, fontWeight: 600, letterSpacing: "0.08em" }}>
                  柳慕縈 <span style={{ color: gold }}>|</span> Ling
                </div>
                <div style={{ height: 3, background: gold, borderRadius: 2, margin: "10px 0 8px" }} />
                <p style={{ opacity: 0.88, margin: 0, textAlign: "right", letterSpacing: "0.14em", fontSize: 14 }}>
                  {portfolioSettings.tagline}
                </p>
              </div>
              <div className="pf-hero-actions" style={{ display: "flex", gap: 12, marginTop: 28, flexWrap: "wrap" }}>
                <a
                  href="#portfolio-categories"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById("portfolio-categories")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  style={{ border: `1px solid ${gold}`, color: gold, borderRadius: 999, padding: "9px 22px", textDecoration: "none", fontWeight: 600 }}
                >
                  看作品集
                </a>
                <a
                  href="#portfolio-pricing"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById("portfolio-pricing")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  style={{ border: `1px solid ${gold}`, color: gold, borderRadius: 999, padding: "9px 22px", textDecoration: "none", fontWeight: 600 }}
                >
                  價目表
                </a>
                <a
                  href="#portfolio-terms"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById("portfolio-terms")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  style={{ border: `1px solid ${gold}`, color: gold, borderRadius: 999, padding: "9px 22px", textDecoration: "none", fontWeight: 600 }}
                >
                  委託須知
                </a>
              </div>
              <div
                style={{
                  marginTop: 30,
                  border: "1px solid rgba(212,163,89,0.5)",
                  borderRadius: cardRadius,
                  padding: "18px 22px",
                  background: "rgba(248,249,250,0.06)",
                  maxWidth: 420,
                }}
              >
                <div className="font-display" style={{ fontSize: 22, fontWeight: 600 }}>插畫作品集</div>
                <div style={{ opacity: 0.85, marginTop: 6 }}>
                  {portfolioCategories.length} 個畫風分類・{portfolioArtworks.length} 件公開作品
                </div>
              </div>
            </div>

            <div className="pf-hero-visual">
              <div
                style={{
                  position: "relative",
                  aspectRatio: "4 / 5",
                  maxHeight: 560,
                  width: "100%",
                  overflow: "hidden",
                  borderRadius: "230px 230px 26px 26px",
                  border: `2px solid ${gold}`,
                  boxShadow: "0 24px 48px rgba(0,0,0,0.35)",
                  background: snow,
                }}
              >
                <SafeImage
                  src={portfolioHeroUrl}
                  alt="柳慕縈形象主視覺"
                  width={1638}
                  height={2048}
                  style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 18%", display: "block" }}
                />
              </div>
              <svg viewBox="0 0 80 80" aria-hidden="true" style={{ position: "absolute", right: -8, top: 22, width: 58, height: 58 }}>
                <GoldFlower x={40} y={42} s={0.55} rotate={12} />
                <GoldLeaf x={6} y={68} rotate={-20} s={0.55} />
              </svg>
            </div>
          </div>
        </header>

        {/* Categories */}
        <section id="portfolio-categories" style={{ background: marbleSage, borderRadius: 36, padding: "38px clamp(16px, 4vw, 36px)", marginTop: 26, position: "relative", overflow: "hidden" }}>
          <GoldFloralBranch style={{ position: "absolute", top: -26, right: -40, width: 230, opacity: 0.5 }} />
          <div style={{ position: "relative" }}>
            <SectionHeading title="作品集" sub="依畫風分類，點進去看範例作品" />

            <div className="grid grid-cols-2 lg:grid-cols-4" style={{ gap: 16, marginTop: 24 }}>
              {portfolioCategories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => openCategory(c.id)}
                  onMouseEnter={() => preloadCategoryArtworks(c.id)}
                  onTouchStart={() => preloadCategoryArtworks(c.id)}
                  onFocus={() => preloadCategoryArtworks(c.id)}
                  aria-label={`${c.name}，點開看作品`}
                  className="pf-lift"
                  style={{
                    textAlign: "left",
                    background: cloud,
                    border: cardBorder,
                    borderRadius: cardRadius,
                    overflow: "hidden",
                    padding: 0,
                    color: pine,
                    position: "relative",
                  }}
                >
                  <div style={{ position: "relative", aspectRatio: "4 / 3", overflow: "hidden" }}>
                    {c.isSensitive ? (
                      // 敏感分類封面不用模糊原圖（會灰成一片像載入失敗），
                      // 改用深綠大理石紋＋金線花卉線描作刻意設計的封面，也不露出原圖。
                      <div
                        aria-label={`${c.name}（敏感內容）`}
                        style={{
                          position: "absolute",
                          inset: 0,
                          background: marblePine,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <GoldFloralBranch style={{ position: "absolute", width: "88%", opacity: 0.85 }} />
                        <span
                          style={{
                            position: "relative",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            border: `1px solid ${gold}`,
                            color: cloud,
                            background: "rgba(23,40,31,0.55)",
                            borderRadius: 999,
                            padding: "5px 14px",
                            fontSize: 13,
                            fontWeight: 600,
                            letterSpacing: "0.08em",
                          }}
                        >
                          <EyeOff size={15} />
                          敏感內容
                        </span>
                      </div>
                    ) : (
                      <SafeImage
                        src={c.coverUrl}
                        alt={c.name}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    )}
                    <span
                      style={{
                        position: "absolute",
                        top: 10,
                        right: 10,
                        background: pine,
                        color: cloud,
                        borderRadius: 999,
                        padding: "2px 10px",
                        fontSize: 12,
                      }}
                    >
                      {counts.get(c.id) ?? 0} 件
                    </span>
                    <span
                      style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        bottom: 0,
                        padding: "26px 14px 10px",
                        background: "linear-gradient(180deg, transparent, rgba(23,40,31,0.72))",
                        color: cloud,
                        display: "flex",
                        alignItems: "flex-end",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <span className="font-display" style={{ fontSize: 18, fontWeight: 600, letterSpacing: "0.06em" }}>{c.name}</span>
                      <svg viewBox="0 0 80 80" aria-hidden="true" style={{ width: 30, height: 30, flexShrink: 0 }}>
                        <GoldFlower x={40} y={44} s={0.42} rotate={16} />
                      </svg>
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="portfolio-pricing" style={{ background: marbleCream, borderRadius: 36, padding: "38px clamp(16px, 4vw, 36px)", marginTop: 26, position: "relative", overflow: "hidden" }}>
          <GoldFloralBranch style={{ position: "absolute", top: -26, left: -40, width: 230, opacity: 0.45, transform: "scaleX(-1)" }} />
          <div style={{ position: "relative" }}>
            <SectionHeading title="價目表" />
            <div style={{ maxWidth: 760, margin: "18px auto 0", textAlign: "center", color: graphite, lineHeight: 1.9 }}>
              {portfolioPricingNotes.map((note) => (
                <p key={note} style={{ margin: "2px 0" }}>
                  <EmphasizedText text={note} />
                </p>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3" style={{ gap: 16, marginTop: 26 }}>
              {portfolioPricing.map((group) => (
                <article
                  key={group.name}
                  style={{
                    background: cloud,
                    border: cardBorder,
                    borderRadius: cardRadius,
                    padding: "20px 22px",
                    boxShadow: "0 8px 20px rgba(31,56,44,0.07)",
                  }}
                >
                  <h3 className="font-display" style={{ fontSize: 20, fontWeight: 600, margin: 0, letterSpacing: "0.05em" }}>
                    {group.name}
                  </h3>
                  <p style={{ color: graphite, fontSize: 13.5, lineHeight: 1.7, margin: "6px 0 12px", minHeight: "1.7em" }}>
                    {group.description}
                  </p>
                  <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                    {group.items.map((item) => (
                      <li
                        key={item.label}
                        style={{
                          display: "flex",
                          alignItems: "baseline",
                          gap: 8,
                          padding: "7px 0",
                          borderTop: "1px dashed rgba(212,163,89,0.4)",
                          lineHeight: 1.6,
                        }}
                      >
                        <span>
                          {item.label}
                          {item.note && <span style={{ color: graphite, fontSize: 13 }}>（{item.note}）</span>}
                        </span>
                        <span aria-hidden="true" style={{ flex: 1, borderBottom: "1px dotted rgba(92,110,99,0.35)", transform: "translateY(-3px)" }} />
                        <strong style={{ fontWeight: 700, color: pine, whiteSpace: "nowrap", textAlign: "right" }}>
                          {item.price === null
                            ? "洽談"
                            : `NT$${item.price.toLocaleString("en-US")}${item.starting ? " 起" : ""}`}
                        </strong>
                      </li>
                    ))}
                  </ul>
                  {group.note && (
                    <p style={{ color: graphite, fontSize: 13.5, lineHeight: 1.7, margin: "12px 0 0" }}>
                      <EmphasizedText text={group.note} />
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Terms */}
        <section id="portfolio-terms" style={{ background: marbleCream, borderRadius: 36, padding: "40px clamp(16px, 4vw, 40px)", marginTop: 48, position: "relative", overflow: "hidden" }}>
          <GoldFloralBranch flip style={{ position: "absolute", bottom: -34, left: -44, width: 240, opacity: 0.45 }} />
          <div style={{ position: "relative" }}>
            <SectionHeading title="委託須知" />
            <p style={{ textAlign: "center", color: graphite, whiteSpace: "pre-line", marginTop: 14, lineHeight: 1.8 }}>
              {portfolioSettings.termsIntro}
            </p>

            <h3 className="font-display" style={{ fontSize: 24, fontWeight: 600, textAlign: "center", margin: "34px 0 6px", letterSpacing: "0.06em" }}>
              委託流程
            </h3>
            <div style={{ maxWidth: 680, margin: "10px auto 0" }}>
              {processSteps.map((step, i) => (
                <div key={step.title}>
                  <article
                    style={{
                      background: cloud,
                      border: cardBorder,
                      borderRadius: cardRadius,
                      padding: "20px 26px",
                      display: "flex",
                      gap: 18,
                      alignItems: "flex-start",
                      boxShadow: "0 8px 20px rgba(31,56,44,0.07)",
                    }}
                  >
                    <div className="font-display" style={{ fontSize: 30, fontWeight: 600, color: gold, lineHeight: 1.1, minWidth: 38 }}>
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <div>
                      <h4 className="font-display" style={{ fontSize: 19, fontWeight: 600, margin: "2px 0 6px" }}>{step.title}</h4>
                      <p style={{ whiteSpace: "pre-line", lineHeight: 1.8, margin: 0 }}><EmphasizedText text={step.body} /></p>
                    </div>
                  </article>
                  {i < processSteps.length - 1 && <HeartChevron />}
                </div>
              ))}
            </div>

            <div className="grid md:grid-cols-3" style={{ gap: 16, marginTop: 36 }}>
              {otherTerms.map(([title, text]) => (
                <article
                  key={title}
                  style={{
                    background: cloud,
                    border: cardBorder,
                    borderRadius: cardRadius,
                    padding: "22px 24px",
                    boxShadow: "0 8px 20px rgba(31,56,44,0.07)",
                  }}
                >
                  <h3 className="font-display" style={{ fontSize: 20, fontWeight: 600, marginTop: 0, letterSpacing: "0.05em" }}>{title}</h3>
                  <TermsText text={text} bulletAllLines={title === "注意事項"} />
                </article>
              ))}
            </div>
            <div style={{ textAlign: "center", marginTop: 34 }}>
              <a
                href="#/client"
                style={{ background: gold, color: pine, borderRadius: 999, padding: "12px 34px", fontWeight: 700, textDecoration: "none", display: "inline-block" }}
              >
                前往委託單
              </a>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer
          style={{
            background: marblePine,
            color: cloud,
            borderRadius: 36,
            padding: "38px clamp(20px, 5vw, 48px)",
            marginTop: 26,
            position: "relative",
            overflow: "hidden",
            textAlign: "center",
          }}
        >
          <GoldFloralBranch style={{ position: "absolute", top: -24, right: -30, width: 220, opacity: 0.7 }} />
          <GoldFloralBranch flip style={{ position: "absolute", bottom: -28, left: -34, width: 200, opacity: 0.5 }} />
          <div style={{ position: "relative" }}>
            <div
              style={{
                width: 84,
                height: 84,
                borderRadius: "50%",
                overflow: "hidden",
                border: `2px solid ${gold}`,
                margin: "0 auto",
                position: "relative",
                background: snow,
              }}
            >
              <SafeImage
                src={portfolioAvatarUrl}
                alt="柳慕縈頭像"
                width={480}
                height={480}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            </div>
            <div className="font-display" style={{ fontSize: 24, fontWeight: 600, marginTop: 16, letterSpacing: "0.08em" }}>
              柳慕縈 <span style={{ color: gold }}>|</span> Ling
            </div>
            <FloralDivider light />
            <p style={{ opacity: 0.85, letterSpacing: "0.14em", fontSize: 14, marginTop: 14 }}>{portfolioSettings.tagline}</p>
            {/* 聯絡方式：郵箱獨佔一列，其餘社群兩兩並排對齊 */}
            <nav
              aria-label="聯絡方式"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: 10,
                marginTop: 22,
                maxWidth: 560,
                marginLeft: "auto",
                marginRight: "auto",
              }}
            >
              {[
                { icon: <Mail size={16} />, label: "lunar72016@gmail.com", href: "mailto:lunar72016@gmail.com", span: true },
                { icon: <AtSign size={16} />, label: "Threads @liu_mu_ying", href: "https://www.threads.com/@liu_mu_ying" },
                { icon: <Facebook size={16} />, label: "Facebook 柳慕縈", href: "https://www.facebook.com/profile.php?id=100069303396658" },
                { icon: <Palette size={16} />, label: "DeviantArt MuIng830", href: "https://www.deviantart.com/muing830" },
                { icon: <MessageCircle size={16} />, label: "LINE lunar72016", href: null },
                {
                  icon: <span style={{ fontSize: 14, fontWeight: 700, lineHeight: 1 }}>𝕏</span>,
                  label: "X @Muing_315830",
                  href: "https://x.com/Muing_315830",
                },
                {
                  icon: <Youtube size={16} />,
                  label: "YouTube",
                  href: "https://youtube.com/channel/UC26nryM3IF5TlwtnPVBj3AQ",
                },
              ].map((item) => {
                const style = {
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 7,
                  border: "1px solid rgba(212,163,89,0.65)",
                  color: cloud,
                  borderRadius: 999,
                  padding: "9px 10px",
                  fontSize: 13.5,
                  lineHeight: 1.35,
                  textAlign: "center" as const,
                  textDecoration: "none",
                  background: "rgba(248,249,250,0.06)",
                  boxSizing: "border-box" as const,
                  minHeight: 42,
                  height: "100%",
                  minWidth: 0,
                  overflowWrap: "anywhere" as const,
                  ...(item.span ? { gridColumn: "1 / -1" } : {}),
                };
                const content = (
                  <>
                    <span style={{ color: gold, display: "inline-flex", flexShrink: 0 }}>{item.icon}</span>
                    <span style={{ minWidth: 0 }}>{item.label}</span>
                  </>
                );
                return item.href ? (
                  <a key={item.label} href={item.href} target="_blank" rel="noreferrer" style={style}>
                    {content}
                  </a>
                ) : (
                  <span key={item.label} style={style}>
                    {content}
                  </span>
                );
              })}
            </nav>
            <div style={{ borderTop: "1px solid rgba(212,163,89,0.35)", marginTop: 30, paddingTop: 18 }}>
              <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.8, opacity: 0.75 }}>
                © 2026 柳慕縈｜Ling. All rights reserved.
                <br />
                本站作品未經授權請勿轉載、複製或用於商業用途。
              </p>
            </div>
          </div>
        </footer>
      </div>

      {/* 懸浮委託單按鈕：圓形「委」字，固定右下角、離邊緣留間距，燈箱開啟時隱藏避免遮擋操作 */}
      {!lightbox && (
        <a
          href="#/client"
          aria-label="委託單"
          title="委託單"
          className="font-display"
          style={{
            position: "fixed",
            right: "calc(22px + env(safe-area-inset-right, 0px))",
            bottom: "calc(22px + env(safe-area-inset-bottom, 0px))",
            zIndex: 40,
            width: 56,
            height: 56,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: gold,
            color: pine,
            fontSize: 24,
            fontWeight: 700,
            lineHeight: 1,
            textDecoration: "none",
            boxShadow: "0 12px 28px rgba(31,56,44,0.35)",
            border: "1px solid rgba(255,250,240,0.65)",
          }}
        >
          委
        </a>
      )}
      {/* Lightbox */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(23,40,31,0.92)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 60,
            padding: 20,
          }}
        >
          <button
            onClick={() => setLightbox(null)}
            aria-label="關閉"
            style={{ position: "absolute", top: 16, right: 16, background: gold, color: pine, border: "none", borderRadius: 999, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <X size={20} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); navigateLightbox(-1); }}
            aria-label="上一張"
            style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", background: "rgba(248,249,250,0.14)", color: cloud, border: `1px solid ${gold}`, borderRadius: 999, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2 }}
          >
            <ChevronLeft size={22} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); navigateLightbox(1); }}
            aria-label="下一張"
            style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "rgba(248,249,250,0.14)", color: cloud, border: `1px solid ${gold}`, borderRadius: 999, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2 }}
          >
            <ChevronRight size={22} />
          </button>
          <figure
            style={{ margin: 0, width: "min(960px, 100%)", textAlign: "center", position: "relative", touchAction: "pan-y", userSelect: "none", cursor: "grab" }}
            onClick={(e) => e.stopPropagation()}
            onDragStart={(e) => e.preventDefault()}
            onPointerDown={(e) => {
              swipeStartRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
              // 滑鼠拖曳時把指標捕捉到 figure，拖出圖片範圍放開也能收到 pointerup；
              // 敏感內容的「點按顯示」按鈕不捕捉，避免它的 click 被吃掉。
              if (!(e.target as HTMLElement).closest("button")) {
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                  // 部分瀏覽器對已釋放的指標會丟錯，忽略即可，pointerup 仍會在原地觸發。
                }
              }
            }}
            onPointerUp={(e) => {
              const start = swipeStartRef.current;
              swipeStartRef.current = null;
              if (!start || start.pointerId !== e.pointerId) return;
              const dx = e.clientX - start.x;
              const dy = e.clientY - start.y;
              if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) navigateLightbox(dx < 0 ? 1 : -1);
            }}
            onPointerCancel={() => { swipeStartRef.current = null; }}
          >
            <LightboxStage
              key={lightbox.categoryId}
              artworks={lightboxArtworks}
              active={lightbox}
              revealed={revealed}
              onReveal={reveal}
              categoryLabel={categoryName(lightbox.categoryId)}
            />
            <figcaption style={{ color: cloud, marginTop: 12, opacity: 0.9, minHeight: 24 }}>
              {categoryName(lightbox.categoryId)}
              {lightbox.title && <span style={{ opacity: 0.85 }}>・{lightbox.title}</span>}
              {lightboxArtworks.length > 1 && (
                <span style={{ opacity: 0.7 }}>　{lightboxIndex + 1} / {lightboxArtworks.length}</span>
              )}
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}

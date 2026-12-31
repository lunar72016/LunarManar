import { EyeOff, MoonStar, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  PortfolioArtwork,
  portfolioArtworks,
  portfolioAvatarUrl,
  portfolioCategories,
  portfolioHeroUrl,
  portfolioSettings,
} from "@/lib/portfolio";

const pine = "var(--hui-pine)";
const gold = "var(--hui-gold)";
const cloud = "var(--hui-cloud)";
const snow = "var(--hui-snow)";
const graphite = "var(--hui-graphite)";
const border = "var(--hui-border-strong)";

// Muse 圖片服務對同時大量請求不穩定（實測整頁同時載入時多數失敗、成功的是隨機的），
// 所以圖片載入要排隊限流、失敗自動重試，不要一次全部打過去。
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

        slot = acquireImageSlot(priority);
        await slot.promise;
        if (cancelled) {
          slot.release();
          return;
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
        slot.release();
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


// ---- 裝飾元件：九重葛（台灣姑娘）與大襟衫盤扣，皆為 inline SVG 手繪感線條 ----

function BractFlower({ x, y, s = 1, rotate = 0 }: { x: number; y: number; s?: number; rotate?: number }) {
  const petal = "M0,0 C-9,-13 -7,-27 0,-34 C7,-27 9,-13 0,0 Z";
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <path d={petal} fill="#e88ca0" opacity="0.95" />
      <path d={petal} fill="#d96b84" opacity="0.9" transform="rotate(120)" />
      <path d={petal} fill="#f2b8c6" opacity="0.95" transform="rotate(240)" />
      <circle r="3.2" fill="#fdf6e3" />
      <circle r="1.4" fill="#d4a359" />
    </g>
  );
}

function Leaf({ x, y, rotate = 0, s = 1, fill = "#7fae8b" }: { x: number; y: number; rotate?: number; s?: number; fill?: string }) {
  return (
    <path
      d="M0,0 C14,-16 34,-20 48,-14 C40,2 20,10 0,0 Z M2,-1 C16,-7 32,-11 45,-13"
      transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}
      fill={fill}
      stroke="#4e7a5c"
      strokeWidth="1.4"
      opacity="0.92"
    />
  );
}

/** 九重葛枝條：綠葉＋粉紅三瓣苞片，作 hero 對角與區塊角飾。 */
function BougainvilleaBranch({ style, flip = false }: { style?: React.CSSProperties; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 220 170"
      aria-hidden="true"
      style={{ pointerEvents: "none", transform: flip ? "scale(-1,-1)" : undefined, ...style }}
    >
      <path d="M8,162 C60,120 96,84 138,44 C160,24 186,10 214,4" fill="none" stroke="#8a6d4b" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
      <path d="M52,126 C84,118 112,120 140,132 M96,86 C122,74 148,72 172,80" fill="none" stroke="#8a6d4b" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      <Leaf x={30} y={140} rotate={-38} />
      <Leaf x={66} y={108} rotate={24} s={0.9} fill="#5c8a6d" />
      <Leaf x={104} y={76} rotate={-30} s={0.95} />
      <Leaf x={140} y={46} rotate={18} s={0.85} fill="#93bfa0" />
      <Leaf x={92} y={118} rotate={42} s={0.8} fill="#6d9c7c" />
      <Leaf x={150} y={78} rotate={36} s={0.75} />
      <BractFlower x={48} y={128} s={0.95} rotate={-18} />
      <BractFlower x={112} y={84} s={1.1} rotate={24} />
      <BractFlower x={168} y={38} s={1.2} rotate={-8} />
      <BractFlower x={204} y={14} s={0.85} rotate={30} />
      <BractFlower x={140} y={128} s={0.7} rotate={12} />
    </svg>
  );
}

/** 大襟衫斜襟＋盤扣結分隔線。 */
function PankouDivider({ light = false }: { light?: boolean }) {
  const line = light ? "rgba(212,163,89,0.85)" : "rgba(92,138,109,0.65)";
  return (
    <svg viewBox="0 0 240 36" aria-hidden="true" style={{ width: 220, maxWidth: "70%", display: "block", margin: "14px auto 0" }}>
      <path d="M4,26 L92,10" stroke={line} strokeWidth="2" strokeLinecap="round" />
      <path d="M236,26 L148,10" stroke={line} strokeWidth="2" strokeLinecap="round" />
      <g transform="translate(120 16)" fill="none" stroke="#d4a359" strokeWidth="2.4">
        <circle cx="-13" r="7" />
        <circle cx="13" r="7" />
        <path d="M-6,0 C-2,-7 2,-7 6,0 C2,7 -2,7 -6,0 Z" fill="#e88ca0" stroke="none" opacity="0.9" />
        <circle r="2.2" fill="#fdf6e3" stroke="none" />
      </g>
    </svg>
  );
}

function HeartChevron() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: 18, height: 18, display: "block", margin: "10px auto" }}>
      <path d="M12,20 C6,15.5 3,12.4 3,8.9 C3,6 5.2,4 7.8,4 C9.5,4 11.1,5 12,6.4 C12.9,5 14.5,4 16.2,4 C18.8,4 21,6 21,8.9 C21,12.4 18,15.5 12,20 Z" fill="#e88ca0" opacity="0.9" />
    </svg>
  );
}

function SectionHeading({ title, sub }: { title: string; sub?: string }) {
  return (
    <div style={{ textAlign: "center", position: "relative" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
        <svg viewBox="0 0 60 60" aria-hidden="true" style={{ width: 34, height: 34 }}>
          <BractFlower x={30} y={34} s={0.95} />
          <Leaf x={6} y={48} rotate={-24} s={0.55} />
        </svg>
        <h2 className="font-display" style={{ fontSize: 34, fontWeight: 600, margin: 0, letterSpacing: "0.06em" }}>{title}</h2>
        <svg viewBox="0 0 60 60" aria-hidden="true" style={{ width: 34, height: 34, transform: "scaleX(-1)" }}>
          <BractFlower x={30} y={34} s={0.95} />
          <Leaf x={6} y={48} rotate={-24} s={0.55} />
        </svg>
      </div>
      {sub && <p style={{ color: graphite, marginTop: 8 }}>{sub}</p>}
      <PankouDivider />
    </div>
  );
}

const marbleSage =
  "linear-gradient(135deg, rgba(255,255,255,0.55), rgba(255,255,255,0) 42%), repeating-linear-gradient(115deg, rgba(92,138,109,0.10) 0 2px, transparent 2px 90px), repeating-linear-gradient(24deg, rgba(212,163,89,0.10) 0 1px, transparent 1px 130px), linear-gradient(160deg, #e7efe4, #dfe9dc 55%, #eef3ea)";
const marbleCream =
  "linear-gradient(140deg, rgba(255,255,255,0.7), rgba(255,255,255,0) 45%), repeating-linear-gradient(118deg, rgba(92,138,109,0.09) 0 2px, transparent 2px 100px), repeating-linear-gradient(28deg, rgba(212,163,89,0.12) 0 1px, transparent 1px 140px), linear-gradient(165deg, #faf6ea, #f3ecdb 55%, #f8f3e6)";
const marblePine =
  "radial-gradient(ellipse 70% 55% at 85% 0%, rgba(127,174,139,0.35), transparent 60%), repeating-linear-gradient(118deg, rgba(212,163,89,0.07) 0 2px, transparent 2px 110px), linear-gradient(155deg, #274636, #1f382c 55%, #182c22)";
const cardRadius = "30px 10px 30px 10px";
const cardBorder = "1px solid rgba(212,163,89,0.45)";


export default function PortfolioPage() {
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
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

  const visibleArtworks = useMemo(
    () =>
      selectedCategory === null
        ? portfolioArtworks
        : portfolioArtworks.filter((a) => a.categoryId === selectedCategory),
    [selectedCategory],
  );

  const categoryName = (id: number) => portfolioCategories.find((c) => c.id === id)?.name ?? "";

  const pickCategory = (id: number | null) => {
    setSelectedCategory(id);
    document.getElementById("portfolio-artworks")?.scrollIntoView({ behavior: "smooth" });
  };

  const reveal = (id: number) => setRevealed((prev) => new Set(prev).add(id));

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
          <BougainvilleaBranch style={{ position: "absolute", top: -18, right: -24, width: 300, opacity: 0.9 }} />
          <BougainvilleaBranch flip style={{ position: "absolute", bottom: -30, left: -30, width: 260, opacity: 0.55 }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", position: "relative", zIndex: 2 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
              <MoonStar size={20} style={{ color: gold }} />
              {portfolioSettings.artistName}
            </div>
            <a
              href="#/client"
              style={{
                background: gold,
                color: pine,
                borderRadius: 999,
                padding: "9px 22px",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              委託單
            </a>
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
              <div style={{ display: "flex", gap: 12, marginTop: 28, flexWrap: "wrap" }}>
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
              <div
                style={{
                  position: "absolute",
                  left: -14,
                  bottom: -18,
                  width: 118,
                  height: 118,
                  borderRadius: "50%",
                  overflow: "hidden",
                  border: `3px solid ${gold}`,
                  boxShadow: "0 14px 30px rgba(0,0,0,0.35)",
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
              <svg viewBox="0 0 60 60" aria-hidden="true" style={{ position: "absolute", right: -6, top: 26, width: 52, height: 52 }}>
                <BractFlower x={30} y={36} s={1.05} rotate={14} />
                <Leaf x={4} y={52} rotate={-20} s={0.6} />
              </svg>
            </div>
          </div>
        </header>

        {/* Categories */}
        <section id="portfolio-categories" style={{ background: marbleSage, borderRadius: 36, padding: "38px clamp(16px, 4vw, 36px)", marginTop: 26, position: "relative", overflow: "hidden" }}>
          <BougainvilleaBranch style={{ position: "absolute", top: -26, right: -40, width: 230, opacity: 0.5 }} />
          <div style={{ position: "relative" }}>
            <SectionHeading title="作品集" sub="依畫風分類，點進去看範例作品" />

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", margin: "24px 0" }}>
              <button
                onClick={() => pickCategory(null)}
                style={{
                  borderRadius: 999,
                  padding: "7px 18px",
                  border: `1px solid ${border}`,
                  background: selectedCategory === null ? gold : cloud,
                  color: pine,
                  fontWeight: 600,
                }}
              >
                全部
              </button>
              {portfolioCategories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => pickCategory(c.id)}
                  style={{
                    borderRadius: 999,
                    padding: "7px 18px",
                    border: `1px solid ${border}`,
                    background: selectedCategory === c.id ? gold : cloud,
                    color: pine,
                    fontWeight: 600,
                  }}
                >
                  {c.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4" style={{ gap: 16 }}>
              {portfolioCategories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => pickCategory(c.id)}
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
                    <SafeImage
                      src={c.coverUrl}
                      alt={c.name}
                      hideStatusText={c.isSensitive}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                        filter: c.isSensitive ? "blur(18px)" : undefined,
                        transform: c.isSensitive ? "scale(1.15)" : undefined,
                      }}
                    />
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
                  </div>
                  <div style={{ padding: "12px 14px 14px", position: "relative" }}>
                    <div className="font-display" style={{ fontSize: 18, fontWeight: 600 }}>{c.name}</div>
                    <div
                      style={{
                        color: graphite,
                        fontSize: 13,
                        lineHeight: 1.55,
                        height: "3.1em",
                        overflow: "hidden",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                      }}
                    >
                      {c.description}
                    </div>
                    <svg viewBox="0 0 60 60" aria-hidden="true" style={{ position: "absolute", right: 4, bottom: 2, width: 30, height: 30, opacity: 0.85, pointerEvents: "none" }}>
                      <BractFlower x={34} y={38} s={0.72} rotate={18} />
                      <Leaf x={2} y={52} rotate={-18} s={0.45} />
                    </svg>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Artworks */}
        <section id="portfolio-artworks" style={{ marginTop: 44 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <svg viewBox="0 0 60 60" aria-hidden="true" style={{ width: 36, height: 36 }}>
              <BractFlower x={30} y={36} s={0.95} rotate={-10} />
              <Leaf x={4} y={52} rotate={-22} s={0.55} />
            </svg>
            <h2 className="font-display" style={{ fontSize: 30, fontWeight: 600, margin: 0, letterSpacing: "0.05em" }}>
              {selectedCategory === null ? "全部作品" : categoryName(selectedCategory)}
            </h2>
            <div style={{ flex: 1, height: 2, background: `linear-gradient(90deg, ${gold}, transparent)`, borderRadius: 2 }} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4" style={{ gap: 16, marginTop: 20 }}>
            {visibleArtworks.map((a) => {
              const hidden = a.isSensitive && !revealed.has(a.id);
              return (
                <div
                  key={a.id}
                  className="pf-lift"
                  style={{ background: cloud, border: cardBorder, borderRadius: cardRadius, overflow: "hidden" }}
                >
                  <div style={{ position: "relative", aspectRatio: "4 / 5", overflow: "hidden" }}>
                    <button
                      onClick={() => (hidden ? reveal(a.id) : setLightbox(a))}
                      style={{ padding: 0, border: "none", background: "none", width: "100%", height: "100%", display: "block" }}
                      aria-label={hidden ? "敏感內容，點按顯示" : a.title || categoryName(a.categoryId)}
                    >
                      <SafeImage
                        src={a.thumbUrl}
                        alt={a.title || categoryName(a.categoryId)}
                        hideStatusText={hidden}
                        width={a.width}
                        height={a.height}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                          filter: hidden ? "blur(22px)" : undefined,
                          transform: hidden ? "scale(1.15)" : undefined,
                        }}
                      />
                      {hidden && (
                        <span
                          style={{
                            position: "absolute",
                            inset: 0,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 6,
                            color: pine,
                            fontWeight: 600,
                            fontSize: 14,
                            textShadow: `0 1px 8px ${cloud}`,
                          }}
                        >
                          <EyeOff size={22} />
                          敏感內容
                          <span style={{ fontSize: 12, fontWeight: 500 }}>點按顯示</span>
                        </span>
                      )}
                    </button>
                  </div>
                  <button
                    onClick={() => (hidden ? reveal(a.id) : setLightbox(a))}
                    aria-label={hidden ? "敏感內容，點按顯示" : a.title || categoryName(a.categoryId)}
                    style={{
                      display: "block",
                      width: "100%",
                      textAlign: "left",
                      padding: "10px 14px 12px",
                      border: "none",
                      background: "none",
                      color: "inherit",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ fontWeight: 600, height: "1.5em", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
                      {a.title || categoryName(a.categoryId)}
                    </div>
                    <div style={{ color: graphite, fontSize: 13 }}>{categoryName(a.categoryId)}</div>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Terms */}
        <section id="portfolio-terms" style={{ background: marbleCream, borderRadius: 36, padding: "40px clamp(16px, 4vw, 40px)", marginTop: 48, position: "relative", overflow: "hidden" }}>
          <BougainvilleaBranch flip style={{ position: "absolute", bottom: -34, left: -44, width: 240, opacity: 0.45 }} />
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
                      background: i % 2 === 0 ? cloud : snow,
                      border: cardBorder,
                      borderRadius: i % 2 === 0 ? "36px 10px 36px 10px" : "10px 36px 10px 36px",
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
                      <p style={{ whiteSpace: "pre-line", lineHeight: 1.8, margin: 0 }}>{step.body}</p>
                    </div>
                  </article>
                  {i < processSteps.length - 1 && <HeartChevron />}
                </div>
              ))}
            </div>

            <div className="grid md:grid-cols-3" style={{ gap: 16, marginTop: 36 }}>
              {otherTerms.map(([title, text], i) => (
                <article
                  key={title}
                  style={{
                    background: i % 2 === 0 ? cloud : snow,
                    border: cardBorder,
                    borderRadius: i % 2 === 0 ? cardRadius : "10px 30px 10px 30px",
                    padding: "22px 24px",
                    boxShadow: "0 8px 20px rgba(31,56,44,0.07)",
                  }}
                >
                  <h3 className="font-display" style={{ fontSize: 20, fontWeight: 600, marginTop: 0, letterSpacing: "0.05em" }}>{title}</h3>
                  <p style={{ whiteSpace: "pre-line", lineHeight: 1.85, margin: 0 }}>{text}</p>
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
          <BougainvilleaBranch style={{ position: "absolute", top: -24, right: -30, width: 220, opacity: 0.7 }} />
          <BougainvilleaBranch flip style={{ position: "absolute", bottom: -28, left: -34, width: 200, opacity: 0.5 }} />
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
            <PankouDivider light />
            <p style={{ opacity: 0.85, letterSpacing: "0.14em", fontSize: 14, marginTop: 14 }}>{portfolioSettings.tagline}</p>
            <a
              href="#/client"
              style={{ background: gold, color: pine, borderRadius: 999, padding: "11px 30px", fontWeight: 700, textDecoration: "none", display: "inline-block", marginTop: 10 }}
            >
              委託單
            </a>
          </div>
        </footer>
      </div>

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
          <figure style={{ margin: 0, maxWidth: "min(960px, 100%)", textAlign: "center", position: "relative" }} onClick={(e) => e.stopPropagation()}>
            <SafeImage
              key={lightbox.id}
              priority
              src={lightbox.imageUrl}
              alt={lightbox.title || categoryName(lightbox.categoryId)}
              width={lightbox.width}
              height={lightbox.height}
              style={{ maxWidth: "100%", maxHeight: "82vh", objectFit: "contain", borderRadius: 16 }}
            />
            <figcaption style={{ color: cloud, marginTop: 12 }}>
              {lightbox.title || categoryName(lightbox.categoryId)}
              <span style={{ opacity: 0.75 }}>・{categoryName(lightbox.categoryId)}</span>
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}

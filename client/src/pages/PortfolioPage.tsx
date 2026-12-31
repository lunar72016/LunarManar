import { FloralDivider, GoldFlower, GoldHeroBranch } from "@/components/GoldFloral";
import { ArrowLeft, AtSign, ChevronLeft, ChevronRight, EyeOff, Facebook, Instagram, Mail, MessageCircle, MoonStar, X, Youtube } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  PortfolioArtwork,
  PortfolioCategory,
  portfolioArtworks,
  portfolioAvatarUrl,
  portfolioCategories,
  portfolioHeroUrl,
  portfolioPricing,
} from "@/lib/portfolio";
import { PortfolioLang, PortfolioTexts, portfolioLangOptions, portfolioTexts } from "@/lib/portfolioI18n";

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
  loadingText = "圖片載入中…",
  loadFailedText = "圖片載入中斷",
  tapToReloadText = "點按重新載入",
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
  loadingText?: string;
  loadFailedText?: string;
  tapToReloadText?: string;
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
            {loadFailedText}
            <span style={{ fontSize: 12, opacity: 0.75 }}>{tapToReloadText}</span>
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
        {hideStatusText ? null : loadingText}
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

/** 預載某分類全部作品的燈箱大圖，點開/切換即可立即顯示。 */
function preloadCategoryArtworks(categoryId: number, artworks: PortfolioArtwork[] = portfolioArtworks) {
  for (const a of artworks) {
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
  texts,
}: {
  artworks: PortfolioArtwork[];
  active: PortfolioArtwork;
  revealed: Set<number>;
  onReveal: (id: number) => void;
  categoryLabel: string;
  texts: PortfolioTexts;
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
          {texts.loading}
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
          {texts.sensitive}
          <span style={{ fontSize: 12, fontWeight: 500 }}>{texts.tapToReveal}</span>
        </button>
      )}
    </div>
  );
}

// ---- 裝飾元件：金線花卉共用元件見 @/components/GoldFloral ----

function HeartChevron() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: 18, height: 18, display: "block", margin: "10px auto" }}>
      <path d="M12,20 C6,15.5 3,12.4 3,8.9 C3,6 5.2,4 7.8,4 C9.5,4 11.1,5 12,6.4 C12.9,5 14.5,4 16.2,4 C18.8,4 21,6 21,8.9 C21,12.4 18,15.5 12,20 Z" fill="none" stroke="#c2a15e" strokeWidth="1.6" /><circle cx="12" cy="11" r="1.6" fill="#e88ca0" />
    </svg>
  );
}

function SectionHeading({ title, sub }: { title: string; sub?: string }) {
  // 標題兩側不放小花圖樣、不用模糊遮擋底：讓區塊背景枝條完整呈現，
  // 標題文字直接站在背景上，畫面乾淨不穿透。
  return (
    <div style={{ textAlign: "center", position: "relative" }}>
      <h2 className="font-display pf-balance" style={{ fontSize: 34, fontWeight: 600, margin: 0, letterSpacing: "0.06em", lineHeight: 1.35 }}>{title}</h2>
      {sub && <p className="pf-balance" style={{ color: graphite, margin: "8px auto 0", maxWidth: 560, paddingInline: 8, lineHeight: 1.7 }}>{sub}</p>}
      <FloralDivider />
    </div>
  );
}

/** 須知文字重點詞粗體：關鍵詞依語言由 portfolioI18n 提供，只標記不改內容。 */

function EmphasizedText({ text, keywords }: { text: string; keywords: string[] }) {
  const sorted = [...keywords].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(
    `(${sorted.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
    "g",
  );
  return (
    <>
      {text.split(pattern).map((part, i) =>
        keywords.includes(part) ? (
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
function TermsText({ text, bulletAllLines = false, keywords }: { text: string; bulletAllLines?: boolean; keywords: string[] }) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const blocks: Array<{ type: "heading" | "bullet" | "note"; text: string }> = lines.map((line) => {
    if (line.startsWith("・")) return { type: "bullet", text: line.slice(1).trim() };
    if (bulletAllLines) return { type: "bullet", text: line };
    if (line.startsWith("（")) return { type: "note", text: line };
    return { type: "heading", text: line };
  });
  return (
    <div className="pf-pretty" style={{ lineHeight: 1.85 }}>
      {blocks.map((block, i) => {
        if (block.type === "heading") {
          return (
            <p key={i} style={{ margin: i === 0 ? "0 0 8px" : "16px 0 8px", fontWeight: 600 }}>
              <EmphasizedText text={block.text} keywords={keywords} />
            </p>
          );
        }
        if (block.type === "note") {
          return (
            <p key={i} style={{ margin: "6px 0 0", paddingLeft: "1.35em", color: graphite, fontSize: 14 }}>
              <EmphasizedText text={block.text} keywords={keywords} />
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
              <EmphasizedText text={block.text} keywords={keywords} />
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


const LANG_STORAGE_KEY = "portfolio-lang";
// 匯率 API 失敗時的備援參考匯率（1 TWD 換多少外幣），僅供參考顯示。
const FALLBACK_RATES: Record<string, number> = { USD: 0.03, JPY: 4.9, KRW: 40 };

export default function PortfolioPage() {
  const [lightbox, setLightbox] = useState<PortfolioArtwork | null>(null);
  // 分類縮圖預覽：點分類卡先看該分類全部縮圖，點縮圖才開燈箱；關燈箱回預覽。
  const [previewCategoryId, setPreviewCategoryId] = useState<number | null>(null);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [lang, setLang] = useState<PortfolioLang>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === "en" || saved === "ja" || saved === "ko" ? saved : "zh";
    } catch {
      return "zh";
    }
  });
  const t = portfolioTexts[lang];
  // 即時匯率（1 TWD = ? USD/JPY/KRW）；null 表示尚未取得或失敗（用備援值）。
  const [rates, setRates] = useState<Record<string, number> | null>(null);
  // 作品資料：先用靜態清單立即顯示，Firestore 有資料再換上（管理頁維護）；
  // 讀取失敗或尚未匯入時維持靜態資料，公開頁不空白。
  const [categories, setCategories] = useState<PortfolioCategory[]>(portfolioCategories);
  const [artworks, setArtworks] = useState<PortfolioArtwork[]>(portfolioArtworks);

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;
    let cancelled = false;
    void import("@/lib/portfolioStore")
      .then(({ subscribePortfolioData }) => {
        if (cancelled) return;
        unsubscribe = subscribePortfolioData((data) => {
          setCategories(data.categories);
          setArtworks(data.artworks);
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);
  const [rateDate, setRateDate] = useState<string>("");

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // localStorage 不可用時忽略，切換仍即時生效。
    }
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : lang;
  }, [lang]);

  useEffect(() => {
    const previous = document.title;
    document.title = t.artistName;
    return () => {
      document.title = previous;
    };
  }, [t.artistName]);

  // 外語版才抓匯率：open.er-api.com 免金鑰、支援 CORS；失敗就用備援靜態匯率。
  useEffect(() => {
    if (lang === "zh" || rates) return;
    let cancelled = false;
    fetch("https://open.er-api.com/v6/latest/TWD")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data) => {
        if (cancelled || data?.result !== "success" || !data.rates) return;
        const picked: Record<string, number> = {};
        for (const code of ["USD", "JPY", "KRW"]) {
          if (typeof data.rates[code] === "number") picked[code] = data.rates[code];
        }
        if (Object.keys(picked).length > 0) {
          setRates(picked);
          const updated = data.time_last_update_utc ? new Date(data.time_last_update_utc) : null;
          if (updated && !Number.isNaN(updated.getTime())) {
            setRateDate(updated.toISOString().slice(0, 10));
          }
        }
      })
      .catch(() => {
        // 失敗不顯示錯誤，改用備援匯率（rates 維持 null，formatConverted 會 fallback）。
      });
    return () => {
      cancelled = true;
    };
  }, [lang, rates]);

  /** 外語版參考換算價：NT$ 原價為主，括號附約略外幣金額。 */
  const convertedPrice = (ntPrice: number): string | null => {
    if (lang === "zh") return null;
    const code = lang === "en" ? "USD" : lang === "ja" ? "JPY" : "KRW";
    const rate = rates?.[code] ?? FALLBACK_RATES[code];
    if (!rate) return null;
    const value = ntPrice * rate;
    if (code === "USD") return `approx. US$${Math.round(value).toLocaleString("en-US")}`;
    if (code === "JPY") return `約 ¥${(Math.round(value / 10) * 10).toLocaleString("en-US")}`;
    return `약 ₩${(Math.round(value / 100) * 100).toLocaleString("en-US")}`;
  };

  const counts = useMemo(() => {
    const map = new Map<number, number>();
    for (const a of artworks) map.set(a.categoryId, (map.get(a.categoryId) ?? 0) + 1);
    return map;
  }, [artworks]);

  const categoryName = (id: number) => t.categoryNames[id] ?? categories.find((c) => c.id === id)?.name ?? "";

  // 點分類卡先開縮圖預覽，讓訪客挑喜歡的作品再放大；每次開啟重置敏感顯示，
  // 確保特殊需求縮圖與燈箱一開啟仍是模糊、需點按才顯示。
  const openCategory = (id: number) => {
    if (!artworks.some((a) => a.categoryId === id)) return;
    setRevealed(new Set());
    setLightbox(null);
    setPreviewCategoryId(id);
  };

  const previewArtworks = useMemo(
    () => (previewCategoryId === null ? [] : artworks.filter((a) => a.categoryId === previewCategoryId)),
    [artworks, previewCategoryId],
  );

  const openArtwork = (artwork: PortfolioArtwork) => {
    preloadImage(artwork.imageUrl);
    // 每次從預覽點開都重置，敏感作品不因先前看過就直接露出來。
    setRevealed(new Set());
    setLightbox(artwork);
  };

  const closePreview = () => {
    setLightbox(null);
    setPreviewCategoryId(null);
  };

  // 預覽/燈箱開啟時鎖住背景捲動，關閉後還原。
  useEffect(() => {
    if (previewCategoryId === null && !lightbox) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [previewCategoryId, lightbox]);

  // 燈箱切換範圍是目前作品所屬分類的全部作品。
  const lightboxArtworks = useMemo(
    () => (lightbox ? artworks.filter((a) => a.categoryId === lightbox.categoryId) : []),
    [artworks, lightbox],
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
    if (!lightbox && previewCategoryId === null) return;
    const onKey = (e: KeyboardEvent) => {
      // Esc 先關燈箱回縮圖預覽，再按一次才關預覽回作品集。
      if (e.key === "Escape") {
        if (lightbox) setLightbox(null);
        else closePreview();
      }
      if (lightbox && e.key === "ArrowRight") navigateLightbox(1);
      if (lightbox && e.key === "ArrowLeft") navigateLightbox(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightbox, lightboxArtworks, previewCategoryId]);

  const processSteps = t.processSteps;
  const otherTerms: Array<[string, string, boolean]> = [
    [t.licenseTitle, t.licenseText, false],
    [t.paymentTitle, t.paymentText, false],
    [t.notesTitle, t.notesText, true],
  ];

  return (
    <div style={{ background: cloud, color: pine, minHeight: "100vh" }}>
      <style>{`
        .pf-hero-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(24px,5vw,52px);align-items:center;position:relative;z-index:1}
        .pf-hero-visual{position:relative;width:min(430px,100%);margin:0 auto}
        /* hero 枝條照示意圖拉高：佔 hero 高度大部分、靠右三分之一，置於內容下層 */
        .pf-hero-branch{position:absolute;top:-16px;right:-34px;height:min(94%,620px);width:auto;opacity:.96}
        .pf-lift{transition:transform .25s ease,box-shadow .25s ease}
        /* 多語言斷行：短句平衡分行避免孤字（如日文「す。」「ン」單獨一行），長段落用 pretty 避免末行孤字 */
        .pf-balance{text-wrap:balance}
        .pf-pretty{text-wrap:pretty;overflow-wrap:break-word}
        .pf-tagline{text-wrap:balance;line-height:1.7}
        @media (max-width:820px){.pf-tagline{font-size:13px!important;letter-spacing:.06em!important}}
        .pf-lift:hover{transform:translateY(-3px);box-shadow:0 14px 30px rgba(31,56,44,.16)}
        /* 分類縮圖預覽格：手機 2 欄、平板 3 欄、桌機 4 欄 */
        .pf-preview-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
        @media (min-width:640px){.pf-preview-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}}
        @media (min-width:1024px){.pf-preview-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
        @media (max-width:820px){
          .pf-hero-grid{grid-template-columns:1fr}
          .pf-hero-visual{width:min(380px,92%)}
          /* 手機版枝條縮小靠右上：下端停在署名金線／按鈕區上方，不遮文字與按鈕 */
          .pf-hero-branch{height:248px;right:-50px;top:-18px;opacity:.9}
          /* 區塊枝條往內放露出完整花與垂苞，下端停在分隔線金線上方 */
          .pf-section-branch{height:172px!important;right:0!important;top:-40px!important}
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
          {/* 枝條照示意圖比例拉高靠右，左側文字區保持乾淨 */}
          <GoldHeroBranch className="pf-hero-branch" />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", position: "relative", zIndex: 2 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
              <MoonStar size={20} style={{ color: gold }} />
              {t.artistName}
            </div>
            {/* 語言切換：hero 右上，選擇記在 localStorage，預設繁中 */}
            <nav
              aria-label="Language"
              style={{
                display: "flex",
                flexWrap: "wrap",
                maxWidth: "100%",
                gap: 2,
                background: "rgba(23,40,31,0.55)",
                border: "1px solid rgba(212,163,89,0.55)",
                borderRadius: 999,
                padding: 3,
              }}
            >
              {portfolioLangOptions.map((option) => (
                <button
                  key={option.lang}
                  onClick={() => setLang(option.lang)}
                  aria-pressed={lang === option.lang}
                  style={{
                    border: "none",
                    cursor: "pointer",
                    borderRadius: 999,
                    padding: "4px 10px",
                    fontSize: 12.5,
                    fontWeight: 600,
                    lineHeight: 1.3,
                    whiteSpace: "nowrap",
                    background: lang === option.lang ? gold : "transparent",
                    color: lang === option.lang ? pine : cloud,
                  }}
                >
                  {option.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="pf-hero-grid" style={{ marginTop: 30 }}>
            <div>
              <p className="font-display" style={{ color: gold, letterSpacing: "0.28em", margin: 0, fontSize: 15 }}>Welcome</p>
              <h1 className="font-display" style={{ fontSize: "clamp(38px, 6.5vw, 60px)", fontWeight: 600, margin: "8px 0 4px", letterSpacing: "0.04em" }}>
                {t.statusText}
              </h1>
              <div style={{ marginTop: 18, maxWidth: 380 }}>
                <div className="font-display" style={{ fontSize: 22, fontWeight: 600, letterSpacing: "0.08em" }}>
                  柳慕縈 <span style={{ color: gold }}>|</span> Ling
                </div>
                <div style={{ height: 3, background: gold, borderRadius: 2, margin: "10px 0 8px" }} />
                <p className="pf-tagline" style={{ opacity: 0.88, margin: 0, textAlign: "right", letterSpacing: lang === "zh" ? "0.14em" : "0.06em", fontSize: 14 }}>
                  {t.tagline}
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
                  {t.heroButtons[0]}
                </a>
                <a
                  href="#portfolio-pricing"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById("portfolio-pricing")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  style={{ border: `1px solid ${gold}`, color: gold, borderRadius: 999, padding: "9px 22px", textDecoration: "none", fontWeight: 600 }}
                >
                  {t.heroButtons[1]}
                </a>
                <a
                  href="#portfolio-terms"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById("portfolio-terms")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  style={{ border: `1px solid ${gold}`, color: gold, borderRadius: 999, padding: "9px 22px", textDecoration: "none", fontWeight: 600 }}
                >
                  {t.heroButtons[2]}
                </a>
              </div>
              <div
                style={{
                  marginTop: 30,
                  border: "1px solid rgba(212,163,89,0.5)",
                  borderRadius: cardRadius,
                  padding: "18px 22px",
                  background: "rgba(23,40,31,0.42)",
                  maxWidth: 420,
                }}
              >
                <div className="font-display pf-balance" style={{ fontSize: 22, fontWeight: 600 }}>{t.statsTitle}</div>
                <div className="pf-balance" style={{ opacity: 0.85, marginTop: 6, lineHeight: 1.7 }}>
                  {t.statsLine(categories.length, artworks.length)}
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
                  alt={t.heroAlt}
                  width={1638}
                  height={2048}
                  loadingText={t.loading}
                  loadFailedText={t.loadFailed}
                  tapToReloadText={t.tapToReload}
                  style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 18%", display: "block" }}
                />
              </div>
              <GoldHeroBranch style={{ position: "absolute", right: -8, top: -6, height: 96, width: "auto", opacity: 0.9, filter: "drop-shadow(0 1px 3px rgba(23,40,31,0.55))" }} />
            </div>
          </div>
        </header>

        {/* Categories */}
        <section id="portfolio-categories" style={{ background: marbleSage, borderRadius: 36, padding: "38px clamp(16px, 4vw, 36px)", marginTop: 26, position: "relative", overflow: "hidden" }}>
          <GoldHeroBranch className="pf-section-branch" style={{ position: "absolute", top: -44, right: -10, height: 205, width: "auto", opacity: 0.82 }} />
          <div style={{ position: "relative" }}>
            <SectionHeading title={t.portfolioTitle} sub={t.portfolioSub} />

            <div className="grid grid-cols-2 lg:grid-cols-4" style={{ gap: 16, marginTop: 24 }}>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => openCategory(c.id)}
                  onMouseEnter={() => preloadCategoryArtworks(c.id, artworks)}
                  onTouchStart={() => preloadCategoryArtworks(c.id, artworks)}
                  onFocus={() => preloadCategoryArtworks(c.id, artworks)}
                  aria-label={t.categoryAria(categoryName(c.id))}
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
                        aria-label={t.sensitiveAria(categoryName(c.id))}
                        style={{
                          position: "absolute",
                          inset: 0,
                          background: marblePine,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <GoldHeroBranch style={{ position: "absolute", right: "3%", top: "4%", height: "92%", width: "auto", opacity: 0.85 }} />
                        <span
                          style={{
                            position: "relative",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            border: `1px solid ${gold}`,
                            color: cloud,
                            background: "rgba(23,40,31,0.72)",
                            borderRadius: 999,
                            padding: "5px 14px",
                            fontSize: 13,
                            fontWeight: 600,
                            letterSpacing: "0.08em",
                          }}
                        >
                          <EyeOff size={15} />
                          {t.sensitive}
                        </span>
                      </div>
                    ) : (
                      <SafeImage
                        src={c.coverUrl}
                        alt={categoryName(c.id)}
                        loadingText={t.loading}
                        loadFailedText={t.loadFailed}
                        tapToReloadText={t.tapToReload}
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
                      {t.countBadge(counts.get(c.id) ?? 0)}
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
                      <span className="font-display pf-balance" style={{ fontSize: lang === "en" ? 13.5 : 18, fontWeight: 600, letterSpacing: lang === "en" ? "0.01em" : "0.06em", overflowWrap: "break-word", lineHeight: 1.3, minWidth: 0 }}>{categoryName(c.id)}</span>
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
          <GoldHeroBranch className="pf-section-branch" style={{ position: "absolute", top: -44, right: -10, height: 205, width: "auto", opacity: 0.78 }} />
          <div style={{ position: "relative" }}>
            <SectionHeading title={t.pricingTitle} />
            <div style={{ maxWidth: 760, margin: "18px auto 0", textAlign: "center", color: graphite, lineHeight: 1.9 }}>
              {t.pricingNotes.map((note) => (
                <p key={note} className="pf-balance" style={{ margin: "2px 0" }}>
                  <EmphasizedText text={note} keywords={t.emphasisKeywords} />
                </p>
              ))}
              {lang !== "zh" && (
                <p className="pf-balance" style={{ margin: "6px 0 0", fontSize: 13, opacity: 0.85 }}>{t.rateNote(rateDate)}</p>
              )}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3" style={{ gap: 16, marginTop: 26 }}>
              {portfolioPricing.map((group, groupIndex) => (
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
                  <h3 className="font-display pf-balance" style={{ fontSize: 20, fontWeight: 600, margin: 0, letterSpacing: "0.05em", lineHeight: 1.45 }}>
                    {t.pricingGroups[groupIndex]?.name ?? group.name}
                  </h3>
                  <p className="pf-pretty" style={{ color: graphite, fontSize: 13.5, lineHeight: 1.7, margin: "6px 0 12px", minHeight: "1.7em" }}>
                    {t.pricingGroups[groupIndex]?.description ?? group.description}
                  </p>
                  <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                    {group.items.map((item, itemIndex) => (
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
                        <span className="pf-pretty" style={{ minWidth: 0 }}>
                          {t.pricingGroups[groupIndex]?.items[itemIndex]?.label ?? item.label}
                          {(t.pricingGroups[groupIndex]?.items[itemIndex]?.note ?? item.note) && (
                            <span style={{ color: graphite, fontSize: 13 }}>
                              （{t.pricingGroups[groupIndex]?.items[itemIndex]?.note ?? item.note}）
                            </span>
                          )}
                        </span>
                        <span aria-hidden="true" style={{ flex: 1, borderBottom: "1px dotted rgba(92,110,99,0.35)", transform: "translateY(-3px)" }} />
                        <strong style={{ fontWeight: 700, color: pine, textAlign: "right" }}>
                          {item.price === null ? (
                            t.priceAsk
                          ) : (
                            <>
                              <span style={{ whiteSpace: "nowrap" }}>
                                {item.starting
                                  ? t.priceFrom(`NT$${item.price.toLocaleString("en-US")}`)
                                  : `NT$${item.price.toLocaleString("en-US")}`}
                              </span>
                              {convertedPrice(item.price) && (
                                <span style={{ display: "block", fontSize: 12, fontWeight: 500, color: graphite, whiteSpace: "nowrap" }}>
                                  ({convertedPrice(item.price)})
                                </span>
                              )}
                            </>
                          )}
                        </strong>
                      </li>
                    ))}
                  </ul>
                  {(t.pricingGroups[groupIndex]?.note ?? group.note) && (
                    <p className="pf-pretty" style={{ color: graphite, fontSize: 13.5, lineHeight: 1.7, margin: "12px 0 0" }}>
                      <EmphasizedText text={t.pricingGroups[groupIndex]?.note ?? group.note ?? ""} keywords={t.emphasisKeywords} />
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Terms */}
        <section id="portfolio-terms" style={{ background: marbleCream, borderRadius: 36, padding: "40px clamp(16px, 4vw, 40px)", marginTop: 48, position: "relative", overflow: "hidden" }}>
          <GoldHeroBranch className="pf-section-branch" style={{ position: "absolute", top: -44, right: -10, height: 205, width: "auto", opacity: 0.78 }} />
          <div style={{ position: "relative" }}>
            <SectionHeading title={t.termsTitle} />
            <p className="pf-balance" style={{ textAlign: "center", color: graphite, whiteSpace: "pre-line", margin: "14px auto 0", maxWidth: 640, paddingInline: 8, lineHeight: 1.8 }}>
              {t.termsIntro}
            </p>

            <h3 className="font-display pf-balance" style={{ fontSize: 24, fontWeight: 600, textAlign: "center", margin: "34px 0 6px", letterSpacing: "0.06em", lineHeight: 1.4 }}>
              {t.processTitle}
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
                      <h4 className="font-display pf-balance" style={{ fontSize: 19, fontWeight: 600, margin: "2px 0 6px", lineHeight: 1.45 }}>{step.title}</h4>
                      <p className="pf-pretty" style={{ whiteSpace: "pre-line", lineHeight: 1.8, margin: 0 }}><EmphasizedText text={step.body} keywords={t.emphasisKeywords} /></p>
                    </div>
                  </article>
                  {i < processSteps.length - 1 && <HeartChevron />}
                </div>
              ))}
            </div>

            <div className="grid md:grid-cols-3" style={{ gap: 16, marginTop: 36 }}>
              {otherTerms.map(([title, text, bulletAll]) => (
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
                  <h3 className="font-display pf-balance" style={{ fontSize: 20, fontWeight: 600, marginTop: 0, letterSpacing: "0.05em", lineHeight: 1.45 }}>{title}</h3>
                  <TermsText text={text} bulletAllLines={bulletAll} keywords={t.emphasisKeywords} />
                </article>
              ))}
            </div>
            <div style={{ textAlign: "center", marginTop: 34 }}>
              <a
                href="#/client"
                style={{ background: gold, color: pine, borderRadius: 999, padding: "12px 34px", fontWeight: 700, textDecoration: "none", display: "inline-block" }}
              >
                {t.goCommission}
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
          <GoldHeroBranch style={{ position: "absolute", top: -54, right: -28, height: 238, width: "auto", opacity: 0.8 }} />
          <GoldHeroBranch flip style={{ position: "absolute", bottom: -54, left: -28, height: 218, width: "auto", opacity: 0.55 }} />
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
                alt={t.avatarAlt}
                width={480}
                height={480}
                loadingText={t.loading}
                loadFailedText={t.loadFailed}
                tapToReloadText={t.tapToReload}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            </div>
            <div className="font-display" style={{ fontSize: 24, fontWeight: 600, marginTop: 16, letterSpacing: "0.08em" }}>
              柳慕縈 <span style={{ color: gold }}>|</span> Ling
            </div>
            <FloralDivider light />
            <p className="pf-tagline" style={{ opacity: 0.85, letterSpacing: lang === "zh" ? "0.14em" : "0.06em", fontSize: 14, margin: "14px auto 0", maxWidth: 520, paddingInline: 8 }}>{t.tagline}</p>
            {/* 聯絡方式：郵箱獨佔一列，其餘社群兩兩並排對齊 */}
            <nav
              aria-label={t.contactAria}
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
                { icon: <Instagram size={16} />, label: "@liu_mu_ying", href: "https://www.instagram.com/liu_mu_ying" },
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
                  background: "rgba(23,40,31,0.58)",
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
              <p className="pf-balance" style={{ margin: "0 auto", maxWidth: 560, paddingInline: 8, fontSize: 12.5, lineHeight: 1.8, opacity: 0.75 }}>
                © 2026 柳慕縈｜Ling. All rights reserved.
                <br />
                {t.copyright}
              </p>
            </div>
          </div>
        </footer>
      </div>

      {/* 懸浮委託單按鈕：圓形「委」字，固定右下角、離邊緣留間距，燈箱開啟時隱藏避免遮擋操作 */}
      {!lightbox && previewCategoryId === null && (
        <a
          href="#/client"
          aria-label={t.commissionButton}
          title={t.commissionButton}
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
          {t.commissionButtonChar}
        </a>
      )}
      {/* 分類縮圖預覽：點分類卡先看全部縮圖，點縮圖才開燈箱；關燈箱回到這裡 */}
      {previewCategoryId !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={categoryName(previewCategoryId)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 55,
            background: marbleSage,
            overflowY: "auto",
            overscrollBehavior: "contain",
            WebkitOverflowScrolling: "touch",
          }}
        >
          <div style={{ maxWidth: 1120, margin: "0 auto", padding: "0 clamp(14px, 4vw, 36px) calc(36px + env(safe-area-inset-bottom, 0px))" }}>
            <div
              style={{
                position: "sticky",
                top: 0,
                zIndex: 2,
                display: "flex",
                alignItems: "center",
                gap: 10,
                paddingTop: "calc(14px + env(safe-area-inset-top, 0px))",
                paddingBottom: 12,
                background: "linear-gradient(180deg, rgba(231,239,228,0.97) 78%, rgba(231,239,228,0))",
              }}
            >
              <button
                onClick={closePreview}
                aria-label={t.back}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  background: pine,
                  color: cloud,
                  border: "none",
                  borderRadius: 999,
                  padding: "9px 16px 9px 12px",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                  flexShrink: 0,
                  boxShadow: "0 8px 20px rgba(31,56,44,0.25)",
                }}
              >
                <ArrowLeft size={17} />
                {t.back}
              </button>
              <div style={{ minWidth: 0, flex: 1 }}>
                <h2 className="font-display pf-balance" style={{ margin: 0, fontSize: "clamp(20px, 5vw, 28px)", fontWeight: 700, letterSpacing: "0.05em", lineHeight: 1.3 }}>
                  {categoryName(previewCategoryId)}
                  <span style={{ marginLeft: 10, background: pine, color: cloud, borderRadius: 999, padding: "2px 10px", fontSize: 12, fontWeight: 600, letterSpacing: 0, verticalAlign: "middle", whiteSpace: "nowrap" }}>
                    {t.countBadge(previewArtworks.length)}
                  </span>
                </h2>
                <p className="pf-balance" style={{ margin: "2px 0 0", color: graphite, fontSize: 13 }}>
                  {t.categoryDescriptions[previewCategoryId] ? `${t.categoryDescriptions[previewCategoryId]}・` : ""}{t.previewHint}
                </p>
              </div>
              <button
                onClick={closePreview}
                aria-label={t.close}
                style={{ background: gold, color: pine, border: "none", borderRadius: 999, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}
              >
                <X size={20} />
              </button>
            </div>

            <div className="pf-preview-grid" style={{ marginTop: 8 }}>
              {previewArtworks.map((a, index) => (
                <button
                  key={a.id}
                  onClick={() => openArtwork(a)}
                  onMouseEnter={() => preloadImage(a.imageUrl)}
                  onTouchStart={() => preloadImage(a.imageUrl)}
                  onFocus={() => preloadImage(a.imageUrl)}
                  aria-label={t.artworkAria(a.title || `${categoryName(a.categoryId)} ${index + 1}`)}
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
                    cursor: "pointer",
                  }}
                >
                  <div style={{ position: "relative", aspectRatio: "3 / 4", overflow: "hidden" }}>
                    <SafeImage
                      src={a.thumbUrl}
                      alt={a.title || categoryName(a.categoryId)}
                      loadingText={t.loading}
                      loadFailedText={t.loadFailed}
                      tapToReloadText={t.tapToReload}
                      hideStatusText={a.isSensitive}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                        ...(a.isSensitive ? { filter: "blur(22px)", transform: "scale(1.15)" } : null),
                      }}
                    />
                    {a.isSensitive && (
                      <span
                        style={{
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 6,
                          color: cloud,
                          fontWeight: 600,
                          fontSize: 14,
                          textShadow: "0 1px 10px rgba(23,40,31,0.9)",
                        }}
                      >
                        <EyeOff size={22} />
                        {t.sensitive}
                      </span>
                    )}
                    {a.title && !a.isSensitive && (
                      <span
                        style={{
                          position: "absolute",
                          left: 0,
                          right: 0,
                          bottom: 0,
                          padding: "22px 12px 9px",
                          background: "linear-gradient(180deg, transparent, rgba(23,40,31,0.72))",
                          color: cloud,
                          fontSize: 13.5,
                          fontWeight: 600,
                          letterSpacing: "0.04em",
                        }}
                      >
                        {a.title}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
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
            aria-label={t.close}
            style={{ position: "absolute", top: 16, right: 16, background: gold, color: pine, border: "none", borderRadius: 999, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <X size={20} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); navigateLightbox(-1); }}
            aria-label={t.prev}
            style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", background: "rgba(248,249,250,0.14)", color: cloud, border: `1px solid ${gold}`, borderRadius: 999, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2 }}
          >
            <ChevronLeft size={22} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); navigateLightbox(1); }}
            aria-label={t.next}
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
              texts={t}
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

import { EyeOff, MoonStar, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  PortfolioArtwork,
  portfolioArtworks,
  portfolioCategories,
  portfolioSettings,
} from "@/lib/portfolio";

const pine = "var(--hui-pine)";
const gold = "var(--hui-gold)";
const cloud = "var(--hui-cloud)";
const snow = "var(--hui-snow)";
const graphite = "var(--hui-graphite)";
const border = "var(--hui-border-strong)";

function SafeImage({
  src,
  alt,
  className,
  style,
  width,
  height,
}: {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  width?: number;
  height?: number;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        className={className}
        style={{ ...style, background: snow, color: graphite, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}
        aria-label={alt}
      >
        圖片載入中斷
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      width={width}
      height={height}
      className={className}
      style={style}
      onError={() => setFailed(true)}
    />
  );
}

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

  return (
    <div style={{ background: cloud, color: pine, minHeight: "100vh" }}>
      <div className="container" style={{ paddingTop: 20, paddingBottom: 56 }}>
        {/* Hero */}
        <header
          style={{
            background: pine,
            color: cloud,
            borderRadius: 32,
            padding: "28px clamp(20px, 5vw, 48px) 40px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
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
          <p style={{ color: gold, letterSpacing: "0.18em", marginTop: 36, fontSize: 13 }}>Welcome</p>
          <h1 className="font-display" style={{ fontSize: "clamp(34px, 6vw, 54px)", fontWeight: 600, margin: "6px 0" }}>
            {portfolioSettings.statusText}
          </h1>
          <p style={{ opacity: 0.85 }}>{portfolioSettings.tagline}</p>
          <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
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
              marginTop: 32,
              border: "1px solid rgba(248,249,250,0.25)",
              borderRadius: 24,
              padding: "22px 24px",
              textAlign: "center",
            }}
          >
            <div className="font-display" style={{ fontSize: 24, fontWeight: 600 }}>插畫作品集</div>
            <div style={{ opacity: 0.85, marginTop: 6 }}>
              {portfolioCategories.length} 個畫風分類・{portfolioArtworks.length} 件公開作品
            </div>
          </div>
        </header>

        {/* Categories */}
        <section id="portfolio-categories" style={{ background: snow, borderRadius: 32, padding: "32px clamp(16px, 4vw, 36px)", marginTop: 24 }}>
          <h2 className="font-display" style={{ textAlign: "center", fontSize: 34, fontWeight: 600, margin: 0 }}>作品集</h2>
          <p style={{ textAlign: "center", color: graphite, marginTop: 8 }}>依畫風分類，點進去看範例作品</p>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", margin: "22px 0" }}>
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
                style={{
                  textAlign: "left",
                  background: cloud,
                  border: `1px solid ${border}`,
                  borderRadius: 20,
                  overflow: "hidden",
                  padding: 0,
                  color: pine,
                }}
              >
                <div style={{ position: "relative", aspectRatio: "4 / 3", overflow: "hidden" }}>
                  <SafeImage
                    src={c.coverUrl}
                    alt={c.name}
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
                <div style={{ padding: "12px 14px 14px" }}>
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
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Artworks */}
        <section id="portfolio-artworks" style={{ marginTop: 36 }}>
          <h2 className="font-display" style={{ fontSize: 28, fontWeight: 600 }}>
            {selectedCategory === null ? "全部作品" : categoryName(selectedCategory)}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4" style={{ gap: 16, marginTop: 16 }}>
            {visibleArtworks.map((a) => {
              const hidden = a.isSensitive && !revealed.has(a.id);
              return (
                <div
                  key={a.id}
                  style={{ background: cloud, border: `1px solid ${border}`, borderRadius: 20, overflow: "hidden" }}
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
                  <div style={{ padding: "10px 14px 12px" }}>
                    <div style={{ fontWeight: 600, height: "1.5em", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
                      {a.title || categoryName(a.categoryId)}
                    </div>
                    <div style={{ color: graphite, fontSize: 13 }}>{categoryName(a.categoryId)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Terms */}
        <section id="portfolio-terms" style={{ background: snow, borderRadius: 32, padding: "32px clamp(16px, 4vw, 36px)", marginTop: 40 }}>
          <h2 className="font-display" style={{ textAlign: "center", fontSize: 34, fontWeight: 600, margin: 0 }}>委託須知</h2>
          <p style={{ textAlign: "center", color: graphite, whiteSpace: "pre-line", marginTop: 10 }}>
            {portfolioSettings.termsIntro}
          </p>
          <div style={{ display: "grid", gap: 16, marginTop: 24 }}>
            {terms.map(([title, text]) => (
              <article key={title} style={{ background: cloud, border: `1px solid ${border}`, borderRadius: 20, padding: "20px 22px" }}>
                <h3 className="font-display" style={{ fontSize: 20, fontWeight: 600, marginTop: 0 }}>{title}</h3>
                <p style={{ whiteSpace: "pre-line", lineHeight: 1.8, margin: 0 }}>{text}</p>
              </article>
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: 28 }}>
            <a
              href="#/client"
              style={{ background: gold, color: pine, borderRadius: 999, padding: "11px 30px", fontWeight: 700, textDecoration: "none", display: "inline-block" }}
            >
              前往委託單
            </a>
          </div>
        </section>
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
          <figure style={{ margin: 0, maxWidth: "min(960px, 100%)", textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
            <SafeImage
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

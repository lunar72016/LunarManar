import { SITE_NAV_ITEMS, SiteNavRoute, siteNavLabel } from "@/lib/siteNav";
import { ChevronLeft, ChevronRight, ClipboardList, Images, LayoutDashboard, PenLine } from "lucide-react";
import { useEffect, useState } from "react";

// 全站左側整理選單：四個頁面（作品集／作品集管理／委託單／委託單管理）互相跳轉。
// - overlay 抽屜式，收起時只剩左緣把手，不擠壓、不遮擋原畫面；預設收起，偏好記 localStorage。
// - 四個入口全部直接顯示（使用者確認不需依登入狀態隱藏）。
// - z-index 45：高於漂浮「委」按鈕（40），低於縮圖預覽（55）與燈箱（60），燈箱開啟時把手在下層。

const COLLAPSED_STORAGE_KEY = "site-nav-collapsed";
const LANG_STORAGE_KEY = "portfolio-lang";

const ROUTE_ICONS: Record<SiteNavRoute, typeof Images> = {
  portfolio: Images,
  "portfolio-admin": LayoutDashboard,
  client: PenLine,
  admin: ClipboardList,
};

function readCollapsedPreference(): boolean {
  try {
    const saved = localStorage.getItem(COLLAPSED_STORAGE_KEY);
    if (saved !== null) return saved === "1";
  } catch {
    // localStorage 不可用時用預設值。
  }
  return true; // 預設收起，不影響畫面。
}

export default function SiteNav({ current }: { current: SiteNavRoute }) {
  const [collapsed, setCollapsed] = useState<boolean>(readCollapsedPreference);
  const [lang, setLang] = useState<string>(() => {
    try {
      return localStorage.getItem(LANG_STORAGE_KEY) ?? "zh";
    } catch {
      return "zh";
    }
  });

  // 公開入口文字跟隨作品集語言（同分頁切換不會觸發 storage 事件，輕量輪詢比對）。
  useEffect(() => {
    const syncLang = () => {
      try {
        const saved = localStorage.getItem(LANG_STORAGE_KEY) ?? "zh";
        setLang((prev) => (prev === saved ? prev : saved));
      } catch {
        // 忽略。
      }
    };
    const timer = window.setInterval(syncLang, 1000);
    window.addEventListener("storage", syncLang);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", syncLang);
    };
  }, []);

  const setCollapsedAndRemember = (next: boolean) => {
    setCollapsed(next);
    try {
      localStorage.setItem(COLLAPSED_STORAGE_KEY, next ? "1" : "0");
    } catch {
      // 忽略。
    }
  };

  const items = SITE_NAV_ITEMS;

  if (collapsed) {
    return (
      <button
        type="button"
        aria-label="開啟頁面選單"
        title="頁面選單"
        onClick={() => setCollapsedAndRemember(false)}
        className="fixed left-0 top-1/2 z-[45] flex h-16 w-7 -translate-y-1/2 items-center justify-center rounded-r-full border border-l-0 shadow-md transition-transform hover:translate-x-0.5"
        style={{
          background: "var(--hui-pine)",
          color: "var(--hui-gold)",
          borderColor: "var(--hui-gold)",
        }}
      >
        <ChevronRight size={18} />
      </button>
    );
  }

  return (
    <>
      {/* 手機版點選單外區域收起；桌面版不擋畫面操作（pointer-events-none 僅作視覺層由面板本身處理） */}
      <div
        aria-hidden="true"
        onClick={() => setCollapsedAndRemember(true)}
        className="fixed inset-0 z-[44] bg-black/25 min-[821px]:hidden"
      />
      <nav
        aria-label="頁面選單"
        className="fixed left-0 top-0 z-[45] flex h-full w-52 flex-col shadow-2xl"
        style={{ background: "var(--hui-pine)", color: "var(--hui-cloud)" }}
      >
        <div
          className="flex items-center justify-between px-4 pb-3 pt-5"
          style={{ borderBottom: "1px solid rgba(212,163,89,0.35)" }}
        >
          <span
            className="text-[15px] font-semibold tracking-wide"
            style={{ fontFamily: '"Noto Serif TC", "Songti TC", serif', color: "var(--hui-gold)" }}
          >
            柳慕縈｜Ling
          </span>
          <button
            type="button"
            aria-label="收起選單"
            title="收起選單"
            onClick={() => setCollapsedAndRemember(true)}
            className="flex h-8 w-8 items-center justify-center rounded-full border transition-colors hover:bg-white/10"
            style={{ borderColor: "rgba(212,163,89,0.5)", color: "var(--hui-gold)" }}
          >
            <ChevronLeft size={18} />
          </button>
        </div>
        <ul className="flex flex-col gap-1.5 px-3 py-4">
          {items.map((item) => {
            const Icon = ROUTE_ICONS[item.route];
            const active = item.route === current;
            return (
              <li key={item.route}>
                <a
                  href={item.hash}
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    // 手機版選完自動收起，不擋新頁面；桌面保留使用者偏好。
                    if (window.innerWidth <= 820) setCollapsedAndRemember(true);
                  }}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition-colors"
                  style={
                    active
                      ? { background: "var(--hui-gold)", color: "var(--hui-pine)", fontWeight: 700 }
                      : { color: "var(--hui-cloud)" }
                  }
                  onMouseEnter={(event) => {
                    if (!active) event.currentTarget.style.background = "rgba(212,163,89,0.18)";
                  }}
                  onMouseLeave={(event) => {
                    if (!active) event.currentTarget.style.background = "transparent";
                  }}
                >
                  <Icon size={18} />
                  {siteNavLabel(item, lang)}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

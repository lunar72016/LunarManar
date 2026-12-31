import { SITE_NAV_ITEMS, SiteNavRoute } from "@/lib/siteNav";
import { ChevronLeft, ChevronRight, ClipboardList, Images, LayoutDashboard, PenLine } from "lucide-react";

// 整理頁（#/hub）左側選單：四個入口（作品集／作品集管理／委託單／委託單管理）。
// 收起時只剩左緣把手，不擠壓、不遮擋內容；展開為 overlay 抽屜（桌面版內容區會讓位）。
// z-index 45：高於漂浮「委」按鈕（40），低於縮圖預覽（55）與燈箱（60），燈箱開啟時把手在下層。

const ROUTE_ICONS: Record<SiteNavRoute, typeof Images> = {
  portfolio: Images,
  "portfolio-admin": LayoutDashboard,
  client: PenLine,
  admin: ClipboardList,
};

export default function SiteNav({
  current,
  collapsed,
  onCollapsedChange,
}: {
  current: SiteNavRoute;
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
}) {
  if (collapsed) {
    return (
      <button
        type="button"
        aria-label="開啟頁面選單"
        title="頁面選單"
        onClick={() => onCollapsedChange(false)}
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
      {/* 手機版點選單外區域收起 */}
      <div
        aria-hidden="true"
        onClick={() => onCollapsedChange(true)}
        className="fixed inset-0 z-[44] bg-black/25 min-[821px]:hidden"
      />
      <nav
        aria-label="整理頁選單"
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
            onClick={() => onCollapsedChange(true)}
            className="flex h-8 w-8 items-center justify-center rounded-full border transition-colors hover:bg-white/10"
            style={{ borderColor: "rgba(212,163,89,0.5)", color: "var(--hui-gold)" }}
          >
            <ChevronLeft size={18} />
          </button>
        </div>
        <ul className="flex flex-col gap-1.5 px-3 py-4">
          {SITE_NAV_ITEMS.map((item) => {
            const Icon = ROUTE_ICONS[item.route];
            const active = item.route === current;
            return (
              <li key={item.route}>
                <a
                  href={item.hash}
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    // 手機版選完自動收起，不擋內容；桌面保留使用者偏好。
                    if (window.innerWidth <= 820) onCollapsedChange(true);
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
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

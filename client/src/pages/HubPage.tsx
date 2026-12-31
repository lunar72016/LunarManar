import SiteNav from "@/components/SiteNav";
import { SiteNavRoute, parseHubRoute } from "@/lib/siteNav";
import { Suspense, lazy, useEffect, useState } from "react";
import ClientPortalPage from "./ClientPortalPage";
import Home from "./Home";

// 整理介面建在委託單管理介面（繪月錄）裡：根路由打開就是左側選單＋委託單管理（預設內容），
// 選單切換四個頁面（子路由 #/hub/*），
// 內容區直接渲染既有頁面元件（不用 iframe），登入狀態共用同一份 FirebaseAuth。
// 公開作品集（#/portfolio）與委託單（#/client）不經過這裡，訪客畫面不變。

const PortfolioPage = lazy(() => import("./PortfolioPage"));
const PortfolioAdminPage = lazy(() => import("./PortfolioAdminPage"));

const COLLAPSED_STORAGE_KEY = "hub-nav-collapsed";

function readCollapsedPreference(): boolean {
  try {
    const saved = localStorage.getItem(COLLAPSED_STORAGE_KEY);
    if (saved !== null) return saved === "1";
  } catch {
    // localStorage 不可用時用預設值。
  }
  // 手機預設收起不擋畫面；桌面預設展開方便切換。
  return window.innerWidth <= 820;
}

export default function HubPage({ hashRoute }: { hashRoute: string }) {
  // 根路由與 #/hub 本身預設顯示委託單管理。
  const page = parseHubRoute(hashRoute) ?? "admin";
  const [collapsed, setCollapsed] = useState<boolean>(readCollapsedPreference);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [page]);

  const setCollapsedAndRemember = (next: boolean) => {
    setCollapsed(next);
    try {
      localStorage.setItem(COLLAPSED_STORAGE_KEY, next ? "1" : "0");
    } catch {
      // 忽略。
    }
  };

  return (
    <div className="min-h-screen">
      <SiteNav current={page} collapsed={collapsed} onCollapsedChange={setCollapsedAndRemember} />
      {/* 桌面展開選單時內容讓位不被遮；手機為 overlay 抽屜 */}
      <div className={collapsed ? "" : "min-[821px]:pl-52"}>
        <Suspense fallback={null}>
          {page === "portfolio" && <PortfolioPage key="portfolio" />}
          {page === "portfolio-admin" && <PortfolioAdminPage key="portfolio-admin" />}
          {page === "client" && <ClientPortalPage key="client" />}
          {page === "admin" && <Home key="admin" />}
        </Suspense>
      </div>
    </div>
  );
}

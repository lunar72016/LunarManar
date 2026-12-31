import SiteNav from "@/components/SiteNav";
import { SiteNavRoute, parseHubRoute } from "@/lib/siteNav";
import { Suspense, lazy, useEffect, useState } from "react";
import ClientPortalPage from "./ClientPortalPage";
import Home from "./Home";

// 整理頁（#/hub）：繪師自己用的整合頁，左側選單切換四個頁面，
// 內容區直接渲染既有頁面元件（不用 iframe），登入狀態共用同一份 FirebaseAuth。
// 公開作品集（#/portfolio）與委託單（#/client）不經過這裡，訪客畫面不變。

const PortfolioPage = lazy(() => import("./PortfolioPage"));
const PortfolioAdminPage = lazy(() => import("./PortfolioAdminPage"));

const COLLAPSED_STORAGE_KEY = "hub-nav-collapsed";
const LAST_PAGE_STORAGE_KEY = "hub-last-page";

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

function readLastPage(): SiteNavRoute {
  try {
    const saved = localStorage.getItem(LAST_PAGE_STORAGE_KEY);
    if (saved === "portfolio" || saved === "portfolio-admin" || saved === "client" || saved === "admin") {
      return saved;
    }
  } catch {
    // 忽略。
  }
  return "portfolio";
}

export default function HubPage({ hashRoute }: { hashRoute: string }) {
  const page = parseHubRoute(hashRoute);
  const [collapsed, setCollapsed] = useState<boolean>(readCollapsedPreference);

  // #/hub 本身導向最近使用的分頁（第一次進來是作品集）。
  useEffect(() => {
    if (!page) {
      window.location.hash = `/hub/${readLastPage()}`;
    }
  }, [page]);

  useEffect(() => {
    if (!page) return;
    try {
      localStorage.setItem(LAST_PAGE_STORAGE_KEY, page);
    } catch {
      // 忽略。
    }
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

  if (!page) return null;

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

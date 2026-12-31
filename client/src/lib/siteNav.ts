// 整理頁（#/hub）左側選單的入口定義與路由解析。
// 整理頁是繪師自己用的整合頁，四個入口全部直接顯示；
// 公開的作品集（#/portfolio）與委託單（#/client）維持原樣，不出現此選單。

export type SiteNavRoute = "portfolio" | "portfolio-admin" | "client" | "admin";

export type SiteNavItem = {
  route: SiteNavRoute;
  /** 整理頁內的 hash 路由。 */
  hash: string;
  label: string;
};

export const SITE_NAV_ITEMS: SiteNavItem[] = [
  { route: "portfolio", hash: "#/hub/portfolio", label: "作品集" },
  { route: "portfolio-admin", hash: "#/hub/portfolio-admin", label: "作品集管理" },
  { route: "client", hash: "#/hub/client", label: "委託單" },
  { route: "admin", hash: "#/hub/admin", label: "委託單管理" },
];

export function isHubRoute(hashRoute: string): boolean {
  return hashRoute === "/hub" || hashRoute.startsWith("/hub/");
}

/**
 * 整理介面建在委託單管理介面（繪月錄）裡：根路由（#/ 或無 hash）就是整理介面，
 * 預設內容為委託單管理；#/hub/* 為切換到其他頁面時的子路由。
 */
export function isShellRoute(hashRoute: string): boolean {
  return hashRoute === "" || hashRoute === "/" || isHubRoute(hashRoute);
}

/** 解析整理頁子路由；#/hub 本身回傳 null（由頁面導向預設分頁）。 */
export function parseHubRoute(hashRoute: string): SiteNavRoute | null {
  const match = hashRoute.match(/^\/hub\/(portfolio-admin|portfolio|client|admin)(\/.*)?$/);
  return match ? (match[1] as SiteNavRoute) : null;
}

/**
 * 整理頁內的既有頁面元件仍可能用舊 hash 跳轉（例如漂浮「委」按鈕 #/client、
 * 管理頁頂欄按鈕、委託單進度查詢 #/client/progress/CODE）。
 * 把這些舊 hash 對應回整理頁子路由，讓使用者留在整理頁內切換；
 * 非四個頁面的 hash 回傳 null（不攔截）。
 */
export function mapLegacyHashToHub(hashRoute: string): string | null {
  if (hashRoute === "" || hashRoute === "/") return "/hub/admin";
  if (hashRoute === "/portfolio" || hashRoute.startsWith("/portfolio/") || hashRoute.startsWith("/portfolio?")) {
    return "/hub/portfolio";
  }
  if (hashRoute === "/portfolio-admin" || hashRoute.startsWith("/portfolio-admin?")) {
    return "/hub/portfolio-admin";
  }
  if (hashRoute === "/client" || hashRoute.startsWith("/client/") || hashRoute.startsWith("/client?")) {
    return `/hub${hashRoute}`;
  }
  return null;
}

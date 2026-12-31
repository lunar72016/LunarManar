// 全站左側整理選單的入口定義。
// 使用者確認此選單不需依登入狀態隱藏，四個入口全部直接顯示。

export type SiteNavRoute = "portfolio" | "portfolio-admin" | "client" | "admin";

export type SiteNavItem = {
  route: SiteNavRoute;
  hash: string;
  /** 繁中標籤（管理入口固定繁中）。 */
  label: string;
  /** 公開入口的外語標籤，跟隨作品集語言設定。 */
  labels?: Record<string, string>;
};

export const SITE_NAV_ITEMS: SiteNavItem[] = [
  {
    route: "portfolio",
    hash: "#/portfolio",
    label: "作品集",
    labels: { zh: "作品集", en: "Portfolio", ja: "作品集", ko: "포트폴리오" },
  },
  { route: "portfolio-admin", hash: "#/portfolio-admin", label: "作品集管理" },
  {
    route: "client",
    hash: "#/client",
    label: "委託單",
    labels: { zh: "委託單", en: "Commission", ja: "依頼フォーム", ko: "의뢰서" },
  },
  { route: "admin", hash: "#/", label: "委託單管理" },
];

export function siteNavLabel(item: SiteNavItem, lang: string): string {
  return item.labels?.[lang] ?? item.label;
}

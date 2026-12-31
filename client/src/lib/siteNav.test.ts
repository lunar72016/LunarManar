import { describe, expect, it } from "vitest";
import { SITE_NAV_ITEMS, isHubRoute, isShellRoute, mapLegacyHashToHub, parseHubRoute } from "./siteNav";

describe("siteNav (hub)", () => {
  it("lists all four pages under the hub route", () => {
    expect(SITE_NAV_ITEMS.map((item) => item.route)).toEqual([
      "portfolio",
      "portfolio-admin",
      "client",
      "admin",
    ]);
    expect(SITE_NAV_ITEMS.map((item) => item.hash)).toEqual([
      "#/hub/portfolio",
      "#/hub/portfolio-admin",
      "#/hub/client",
      "#/hub/admin",
    ]);
  });

  it("parses hub sub-routes", () => {
    expect(isHubRoute("/hub")).toBe(true);
    expect(isHubRoute("/hub/client")).toBe(true);
    expect(isHubRoute("/portfolio")).toBe(false);
    // 根路由就是整理介面（繪月錄），公開頁不是。
    expect(isShellRoute("")).toBe(true);
    expect(isShellRoute("/")).toBe(true);
    expect(isShellRoute("/hub/client")).toBe(true);
    expect(isShellRoute("/portfolio")).toBe(false);
    expect(isShellRoute("/client")).toBe(false);
    expect(parseHubRoute("/hub")).toBeNull();
    expect(parseHubRoute("/hub/portfolio")).toBe("portfolio");
    expect(parseHubRoute("/hub/portfolio-admin")).toBe("portfolio-admin");
    expect(parseHubRoute("/hub/client/progress/HY-ABC")).toBe("client");
    expect(parseHubRoute("/hub/admin")).toBe("admin");
    expect(parseHubRoute("/portfolio")).toBeNull();
  });

  it("maps legacy in-page hashes back into the hub", () => {
    expect(mapLegacyHashToHub("")).toBe("/hub/admin");
    expect(mapLegacyHashToHub("/")).toBe("/hub/admin");
    expect(mapLegacyHashToHub("/portfolio")).toBe("/hub/portfolio");
    expect(mapLegacyHashToHub("/portfolio-admin")).toBe("/hub/portfolio-admin");
    expect(mapLegacyHashToHub("/client")).toBe("/hub/client");
    expect(mapLegacyHashToHub("/client/progress/HY-ABC")).toBe("/hub/client/progress/HY-ABC");
    expect(mapLegacyHashToHub("/hub/client")).toBeNull();
    expect(mapLegacyHashToHub("/progress/xyz")).toBeNull();
  });
});

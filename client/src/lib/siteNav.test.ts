import { describe, expect, it } from "vitest";
import { SITE_NAV_ITEMS, siteNavLabel } from "./siteNav";

describe("siteNav", () => {
  it("lists all four pages in order", () => {
    expect(SITE_NAV_ITEMS.map((item) => item.route)).toEqual([
      "portfolio",
      "portfolio-admin",
      "client",
      "admin",
    ]);
    expect(SITE_NAV_ITEMS.map((item) => item.hash)).toEqual([
      "#/portfolio",
      "#/portfolio-admin",
      "#/client",
      "#/",
    ]);
  });

  it("follows portfolio language for public entries, keeps admin labels in zh", () => {
    const [portfolio, portfolioAdmin] = SITE_NAV_ITEMS;
    expect(siteNavLabel(portfolio, "en")).toBe("Portfolio");
    expect(siteNavLabel(portfolio, "ja")).toBe("作品集");
    expect(siteNavLabel(portfolioAdmin, "en")).toBe("作品集管理");
    expect(siteNavLabel(portfolio, "unknown")).toBe("作品集");
  });
});

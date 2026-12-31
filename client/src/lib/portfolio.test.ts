import { describe, expect, it } from "vitest";
import { portfolioArtworks, portfolioCategories, portfolioPricing } from "./portfolio";

describe("portfolio data", () => {
  it("has unique category and artwork ids", () => {
    expect(new Set(portfolioCategories.map((c) => c.id)).size).toBe(portfolioCategories.length);
    expect(new Set(portfolioArtworks.map((a) => a.id)).size).toBe(portfolioArtworks.length);
  });

  it("references only existing categories", () => {
    const ids = new Set(portfolioCategories.map((c) => c.id));
    for (const artwork of portfolioArtworks) expect(ids.has(artwork.categoryId)).toBe(true);
  });

  it("loads every image over https from outside the repository", () => {
    const urls = [
      ...portfolioCategories.map((c) => c.coverUrl),
      ...portfolioArtworks.flatMap((a) => [a.imageUrl, a.thumbUrl]),
    ];
    for (const url of urls) expect(url.startsWith("https://")).toBe(true);
  });

  it("has a price group for every category in category order, plus character design last", () => {
    const categoryNames = portfolioCategories.map((c) => c.name);
    expect(portfolioPricing.slice(0, categoryNames.length).map((g) => g.name)).toEqual(categoryNames);
    expect(portfolioPricing[portfolioPricing.length - 1].name).toBe("角色造型及服裝設計（含立繪）");
    expect(portfolioPricing).toHaveLength(categoryNames.length + 1);
    for (const group of portfolioPricing) {
      expect(group.items.length).toBeGreaterThan(0);
      for (const item of group.items) {
        if (item.price !== null) expect(item.price).toBeGreaterThan(0);
      }
    }
  });
});

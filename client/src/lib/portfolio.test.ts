import { describe, expect, it } from "vitest";
import { portfolioArtworks, portfolioCategories } from "./portfolio";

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
});

import { describe, expect, it } from "vitest";
import { portfolioArtworks, portfolioCategories } from "./portfolio";
import {
  buildStaticPortfolioData,
  cloudinaryTransformUrl,
  normalizePortfolioData,
} from "./portfolioStore";

describe("portfolioStore", () => {
  it("builds a static snapshot with all categories and artworks", () => {
    const data = buildStaticPortfolioData(123);
    expect(data.categories).toHaveLength(portfolioCategories.length);
    expect(data.artworks).toHaveLength(portfolioArtworks.length);
    expect(data.nextArtworkId).toBe(Math.max(...portfolioArtworks.map((a) => a.id)) + 1);
    expect(data.updatedAt).toBe(123);
  });

  it("round-trips the static snapshot through normalize", () => {
    const data = buildStaticPortfolioData(123);
    const normalized = normalizePortfolioData(JSON.parse(JSON.stringify(data)));
    expect(normalized).not.toBeNull();
    expect(normalized?.artworks).toHaveLength(data.artworks.length);
    expect(normalized?.categories.map((c) => c.coverUrl)).toEqual(
      data.categories.map((c) => c.coverUrl),
    );
  });

  it("rejects missing or empty data so callers fall back to static", () => {
    expect(normalizePortfolioData(null)).toBeNull();
    expect(normalizePortfolioData({})).toBeNull();
    expect(normalizePortfolioData({ artworks: [] })).toBeNull();
    expect(normalizePortfolioData({ artworks: [{ id: "x" }] })).toBeNull();
  });

  it("drops invalid artworks and keeps category text from static data", () => {
    const normalized = normalizePortfolioData({
      categories: [{ id: 9, name: "被改掉的名字", coverUrl: "https://example.com/cover.jpg" }],
      artworks: [
        { id: 900, categoryId: 9, title: "新圖", imageUrl: "https://example.com/a.jpg", thumbUrl: "https://example.com/t.jpg", width: 800, height: 600, isSensitive: true },
        { id: 900, categoryId: 9, imageUrl: "https://example.com/dup.jpg" },
        { id: 901, categoryId: 999, imageUrl: "https://example.com/bad.jpg" },
        { id: 902, categoryId: 9, imageUrl: "" },
      ],
      nextArtworkId: 5,
    });
    expect(normalized?.artworks).toHaveLength(1);
    expect(normalized?.artworks[0].isSensitive).toBe(true);
    expect(normalized?.nextArtworkId).toBe(901);
    const eyes = normalized?.categories.find((c) => c.id === 9);
    expect(eyes?.name).toBe("眼睛條");
    expect(eyes?.coverUrl).toBe("https://example.com/cover.jpg");
  });

  it("inserts Cloudinary transforms into upload urls", () => {
    expect(
      cloudinaryTransformUrl(
        "https://res.cloudinary.com/bbvd3eqz/image/upload/v1/portfolio/artwork-1.jpg",
        640,
      ),
    ).toBe(
      "https://res.cloudinary.com/bbvd3eqz/image/upload/w_640,c_limit,f_auto,q_auto/v1/portfolio/artwork-1.jpg",
    );
    expect(cloudinaryTransformUrl("https://example.com/a.jpg", 640)).toBe("https://example.com/a.jpg");
  });
});

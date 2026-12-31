import { describe, expect, it } from "vitest";
import { portfolioArtworks, portfolioCategories } from "./portfolio";
import {
  buildStaticPortfolioData,
  cloudinaryTransformUrl,
  computeDragTargetIndex,
  normalizePortfolioData,
  reorderArtworksInCategory,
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

  it("reorders within a category without moving other categories", () => {
    const mk = (id: number, categoryId: number) => ({
      id,
      categoryId,
      title: "",
      description: "",
      imageUrl: `https://example.com/${id}.jpg`,
      thumbUrl: `https://example.com/${id}.jpg`,
      width: 100,
      height: 100,
      isSensitive: false,
    });
    const artworks = [mk(1, 1), mk(2, 2), mk(3, 1), mk(4, 1), mk(5, 2)];
    // 分類 1：第 0 件（id1）拖到第 2 位 → 分類內順序 3,4,1；分類 2 位置不變
    expect(reorderArtworksInCategory(artworks, 1, 0, 2).map((a) => a.id)).toEqual([3, 2, 4, 1, 5]);
    // 分類 1：第 2 件（id4）拖到第 0 位
    expect(reorderArtworksInCategory(artworks, 1, 2, 0).map((a) => a.id)).toEqual([4, 2, 1, 3, 5]);
    // 同位置或超出範圍原樣回傳
    expect(reorderArtworksInCategory(artworks, 1, 1, 1)).toBe(artworks);
    expect(reorderArtworksInCategory(artworks, 1, 0, 9)).toBe(artworks);
  });

  it("computes drag target index from item midpoints", () => {
    // 4 件各高 100、間距 12：tops 0/112/224/336，中點 50/162/274/386
    const tops = [0, 112, 224, 336];
    const heights = [100, 100, 100, 100];
    expect(computeDragTargetIndex(tops, heights, 0, 0)).toBe(0);
    expect(computeDragTargetIndex(tops, heights, 0, 100)).toBe(0); // 中心 150 未過 162
    expect(computeDragTargetIndex(tops, heights, 0, 130)).toBe(1); // 中心 180 過 162
    expect(computeDragTargetIndex(tops, heights, 0, 400)).toBe(3);
    expect(computeDragTargetIndex(tops, heights, 3, -130)).toBe(2); // 中心 256 低於 274
    expect(computeDragTargetIndex(tops, heights, 3, -400)).toBe(0);
    expect(computeDragTargetIndex(tops, heights, 1, -60)).toBe(1); // 中心 102 未低於 50
  });
});

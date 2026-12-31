import { describe, expect, it } from "vitest";
import { clientTexts, clientValueLabel, translateSummary, translateWeekLabel } from "./clientI18n";

describe("clientI18n", () => {
  it("四語言文案齊全", () => {
    const zhKeys = Object.keys(clientTexts.zh).sort();
    for (const lang of ["en", "ja", "ko"] as const) {
      expect(Object.keys(clientTexts[lang]).sort()).toEqual(zhKeys);
      expect(clientTexts[lang].formTitle).not.toBe(clientTexts.zh.formTitle);
      expect(clientTexts[lang].send.length).toBeGreaterThan(0);
    }
  });

  it("選項顯示翻譯、原值不變", () => {
    expect(clientValueLabel("en", "一般上色")).toBe("Standard coloring");
    expect(clientValueLabel("ja", "半身")).toBe("上半身");
    expect(clientValueLabel("ko", "Q版")).toBe("SD 캐릭터");
    expect(clientValueLabel("zh", "半身")).toBe("半身");
    expect(clientValueLabel("en", "Facebook")).toBe("Facebook");
  });

  it("摘要與週次標籤翻譯", () => {
    expect(translateSummary("en", "2 人 · 半身 · 一般上色")).toContain("Half-body");
    expect(translateWeekLabel("ja", "5月第二週")).toBe("5月第2週");
    expect(translateWeekLabel("en", "尚未排定週次")).toContain("not scheduled");
  });
});

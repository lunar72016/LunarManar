import { describe, expect, it } from "vitest";
import { portfolioCategories, portfolioPricing } from "./portfolio";
import { PortfolioLang, portfolioTexts } from "./portfolioI18n";

const langs: PortfolioLang[] = ["zh", "en", "ja", "ko"];

describe("portfolio i18n", () => {
  it("has a name for every category in every language", () => {
    for (const lang of langs) {
      for (const category of portfolioCategories) {
        expect(portfolioTexts[lang].categoryNames[category.id]).toBeTruthy();
      }
    }
  });

  it("has a pricing group and item label for every price in every language", () => {
    for (const lang of langs) {
      const groups = portfolioTexts[lang].pricingGroups;
      expect(groups).toHaveLength(portfolioPricing.length);
      groups.forEach((group, i) => {
        expect(group.name).toBeTruthy();
        expect(group.items).toHaveLength(portfolioPricing[i].items.length);
        for (const item of group.items) expect(item.label).toBeTruthy();
      });
    }
  });

  it("has six process steps and full terms in every language", () => {
    for (const lang of langs) {
      const t = portfolioTexts[lang];
      expect(t.processSteps).toHaveLength(6);
      for (const step of t.processSteps) {
        expect(step.title).toBeTruthy();
        expect(step.body).toBeTruthy();
      }
      expect(t.licenseText).toContain("*1.5");
      expect(t.paymentText).toContain("PayPal");
      expect(t.notesText).toContain("R15");
    }
  });
});

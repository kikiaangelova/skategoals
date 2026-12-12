import { describe, expect, it } from "vitest";
import sitemap from "../../public/sitemap.xml?raw";
import llms from "../../public/llms.txt?raw";
import { LEGAL_DRAFTS, TBD } from "./legalDrafts";

describe("draft legal documents", () => {
  it("has the eight documents, each in both languages with matching structure", () => {
    expect(LEGAL_DRAFTS.map((d) => d.id)).toEqual([
      "privacy", "terms", "parental-consent", "ai", "cookies", "community", "child-safety", "retention",
    ]);
    for (const d of LEGAL_DRAFTS) {
      expect(d.bg.points.length).toBe(d.en.points.length);
      expect(d.bg.open.length).toBe(d.en.open.length);
      expect(d.bg.open.length).toBeGreaterThan(0);
    }
  });

  it("leaves undecided facts marked the same way in both languages", () => {
    const count = (s: string, m: string) => s.split(m).length - 1;
    for (const d of LEGAL_DRAFTS) {
      expect(count(d.bg.points.join(" "), TBD.bg)).toBe(count(d.en.points.join(" "), TBD.en));
    }
    const retention = LEGAL_DRAFTS.find((d) => d.id === "retention")!;
    expect(retention.en.points.join(" ")).not.toMatch(/\d+\s*(day|month|year)/i);
    expect(retention.bg.points.join(" ")).not.toMatch(/\d+\s*(дни|ден|месец|годин)/i);
  });

  it("uses no long dashes and stays out of the sitemap and llms.txt", () => {
    expect(JSON.stringify(LEGAL_DRAFTS)).not.toMatch(/[\u2013\u2014]/);
    expect(sitemap).not.toContain("legal-drafts");
    expect(llms).not.toContain("legal-drafts");
  });
});

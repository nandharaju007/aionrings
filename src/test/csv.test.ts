import { describe, expect, it } from "vitest";
import { csvCell } from "@/lib/csv";

describe("csvCell", () => {
  it("stops formula-leading values from running in a spreadsheet", () => {
    for (const v of ['=HYPERLINK("http://x","y")', "+1+1", "-2+3", "@SUM(A1)", "\t=1", "\r=1"]) {
      expect(csvCell(v).startsWith(`"'`)).toBe(true);
    }
  });
  it("leaves ordinary values alone and escapes quotes", () => {
    expect(csvCell("Jane")).toBe('"Jane"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell(null)).toBe('""');
    expect(csvCell(3)).toBe('"3"');
  });
});

import { describe, it, expect } from "vitest";
import { formatPKR, formatDate, formatRelativeTime, shortId } from "./format";

describe("formatPKR", () => {
  it("formats null, undefined, and NaN as N/A", () => {
    expect(formatPKR(null)).toBe("N/A");
    expect(formatPKR(undefined)).toBe("N/A");
    expect(formatPKR(NaN)).toBe("N/A");
  });

  it("formats 0 as PKR 0", () => {
    expect(formatPKR(0)).toBe("PKR 0");
  });

  it("formats sub-lac amounts without Lac/Crore suffix", () => {
    expect(formatPKR(99999)).toBe("PKR 99,999");
    expect(formatPKR(500)).toBe("PKR 500");
  });

  it("formats exact 1 Lac and trims trailing zeros", () => {
    expect(formatPKR(100000)).toBe("PKR 100,000 (1 Lac)");
  });

  it("formats amounts in Lac with trimmed decimal places", () => {
    expect(formatPKR(3500000)).toBe("PKR 3,500,000 (35 Lac)");
    expect(formatPKR(3550000)).toBe("PKR 3,550,000 (35.5 Lac)");
    expect(formatPKR(3575000)).toBe("PKR 3,575,000 (35.75 Lac)");
  });

  it("formats amounts in Crore with trimmed decimal places", () => {
    expect(formatPKR(40000000)).toBe("PKR 40,000,000 (4 Cr)");
    expect(formatPKR(45000000)).toBe("PKR 45,000,000 (4.5 Cr)");
    expect(formatPKR(12345678)).toBe("PKR 12,345,678 (1.23 Cr)");
  });
});

describe("shortId", () => {
  it("shortens UUID to 8 characters", () => {
    expect(shortId("11111111-2222-3333-4444-555555555555")).toBe("11111111");
    expect(shortId(null)).toBe("");
  });
});


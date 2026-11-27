import { describe, expect, it } from "vitest";
import { describeDesignChange, type DesignPick } from "@/lib/design-mode";

const pick: DesignPick = {
  selector: "body > h1:nth-of-type(1)", tag: "h1", text: "Hello", color: "#000000",
  background: "", fontSize: "32px", fontWeight: "700", radius: "0px", padding: "0px", html: "<h1>Hello</h1>",
};

describe("describeDesignChange", () => {
  it("returns nothing when no value changed", () => {
    expect(describeDesignChange(pick, { text: "Hello", color: "#000000" })).toBe("");
  });
  it("lists only the changed values", () => {
    const out = describeDesignChange(pick, { text: "Hi", color: "#000000", fontSize: "40px" });
    expect(out).toContain('text: "Hi"');
    expect(out).toContain("font size: 40px");
    expect(out).not.toContain("text color");
  });
});

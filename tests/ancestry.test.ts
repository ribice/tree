import { describe, expect, it } from "vitest";
import { ancestralLine } from "../src/lib/ancestry";
import type { Person } from "../src/lib/people";

const person = (id: string, ...parents: string[]) => ({ id, data: { parents } }) as Person;

describe("profile ancestry", () => {
  const child = person("child", "a", "b");
  const a = person("a");
  const b = person("b", "c");

  it("orders the deepest documented line from ancestor to child", () => {
    const c = person("c");
    expect(ancestralLine(child, [a, b, c, child])).toEqual([c, b, child]);
  });

  it("keeps parent order for equal paths and skips missing records", () => {
    expect(ancestralLine(child, [b, a])).toEqual([a, child]);
    expect(ancestralLine(child, [])).toEqual([child]);
  });

  it("stops cycles without repeating a person", () => {
    expect(ancestralLine(child, [child, person("a", "child")]).map(p => p.id))
      .toEqual(["a", "child"]);
  });
});

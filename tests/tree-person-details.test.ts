import { describe, expect, it } from "vitest";
import {
  treeDisplayName,
  treePersonTooltip,
} from "../src/components/tree/tree-person-details";

const labels = {
  born: "Rođen",
  died: "Umro",
  bornFemale: "Rođena",
  diedFemale: "Umrla",
  birthplace: "Mjesto rođenja",
};

describe("tree person details", () => {
  it("matches the tooltip wording to the person's sex", () => {
    const dates = { birthDate: "1934", deathDate: "2019" };
    expect(treePersonTooltip({ name: "Halim", sex: "m", ...dates }, labels)).toBe(
      "Halim\nRođen: 1934\nUmro: 2019",
    );
    expect(treePersonTooltip({ name: "Hafa", sex: "f", ...dates }, labels)).toBe(
      "Hafa\nRođena: 1934\nUmrla: 2019",
    );
  });

  it("shows original Ribić surnames on tree cards for born Ribić people", () => {
    expect(treeDisplayName("Emina Musić", "Ribić")).toBe("Emina Ribić");
    expect(treeDisplayName("Naida Gradečak", "Ribić")).toBe("Naida Ribić");
    expect(treeDisplayName("Rasim Ribić — Kifić", undefined)).toBe("Rasim Ribić — Kifić");
  });

  it("shows maiden surnames on tree cards for married-in women", () => {
    expect(treeDisplayName("Selma Ribić", "Paldum")).toBe("Selma Paldum");
    expect(treeDisplayName("Dženana Ribić", "Bašić")).toBe("Dženana Bašić");
    expect(treeDisplayName("Fahra Ribić", "Bosnić")).toBe("Fahra Bosnić");
  });

  it("builds a hover tooltip from public vital facts", () => {
    expect(
      treePersonTooltip(
        {
          name: "Emina Musić",
          treeName: "Emina Ribić",
          sex: "f",
          birthDate: "1988",
          deathDate: "",
          birthplace: "Jajce",
          tagline: "Kćerka Esada i Dženane",
        },
        labels,
      ),
    ).toBe(
      [
        "Emina Ribić",
        "Emina Musić",
        "Rođena: 1988",
        "Mjesto rođenja: Jajce",
        "Kćerka Esada i Dženane",
      ].join("\n"),
    );
  });
});

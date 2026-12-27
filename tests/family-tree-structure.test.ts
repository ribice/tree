import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const familyTree = readFileSync("src/components/FamilyTree.tsx", "utf8");

describe("FamilyTree structure", () => {
  it("extracts tree state hooks and presentational subcomponents", () => {
    const expectedFiles = [
      "src/components/tree/TreeSearch.tsx",
      "src/components/tree/TreeControls.tsx",
      "src/components/tree/TreePersonCard.tsx",
      "src/components/tree/useTreeData.ts",
      "src/components/tree/useBranchMode.ts",
      "src/components/tree/useTreeViewport.ts",
      "src/components/tree/relationships.ts",
    ];

    for (const file of expectedFiles) {
      expect(existsSync(file), file).toBe(true);
    }

    expect(familyTree).toContain('from "./tree/TreeSearch"');
    expect(familyTree).toContain('from "./tree/TreeControls"');
    expect(familyTree).toContain('from "./tree/TreePersonCard"');
    expect(familyTree).not.toContain("function PersonCard(");
    expect(familyTree).not.toContain("function PillButton(");
  });

  it("always shows marriage and divorce years on the connector", () => {
    const treeStyles = readFileSync("src/styles/tree.css", "utf8");

    expect(familyTree).toContain("marriageLabel");
    expect(familyTree).toContain('className="tree-marriage-link"');
    expect(familyTree).toContain('className="tree-marriage-hitbox"');
    expect(familyTree).toContain("<text");
    const label = treeStyles.match(/\.tree-marriage-label \{[^}]*\}/)?.[0];
    expect(label).toBeDefined();
    expect(label).not.toContain("opacity");
  });
});

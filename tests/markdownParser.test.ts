import { describe, expect, it } from "vitest";
import { parseInlineMarkdown, parseMarkdownBlocks } from "../src/lib/markdownParser";

describe("markdownParser", () => {
  it("parses bold and inline code cleanly", () => {
    const tokens = parseInlineMarkdown("Use **TypeScript** with `parseMarkdownBlocks` now.");
    expect(tokens).toEqual([
      { type: "text", value: "Use " },
      { type: "bold", value: "TypeScript" },
      { type: "text", value: " with " },
      { type: "code", value: "parseMarkdownBlocks" },
      { type: "text", value: " now." },
    ]);
  });

  it("keeps raw HTML/script tags as literal text tokens without XSS execution", () => {
    const tokens = parseInlineMarkdown('<script>alert("xss")</script> **safe**');
    expect(tokens).toEqual([
      { type: "text", value: '<script>alert("xss")</script> ' },
      { type: "bold", value: "safe" },
    ]);
  });

  it("parses headings, lists, fenced code, and padded tables", () => {
    const md = `### Study Summary
- **Done**: \`14\` topics
- **Next**: \`Valid Brackets\`

| Week | Module | Action |
| --- | --- | --- |
| 1 | Learning | Components |
| 2 | Arena |

1. Run tests
2. Verify build

\`\`\`ts
const ready = true;
\`\`\``;

    const blocks = parseMarkdownBlocks(md);
    expect(blocks).toHaveLength(5);

    expect(blocks[0].type).toBe("heading");
    if (blocks[0].type === "heading") {
      expect(blocks[0].level).toBe(3);
    }

    expect(blocks[1].type).toBe("list");
    if (blocks[1].type === "list") {
      expect(blocks[1].ordered).toBe(false);
      expect(blocks[1].items).toHaveLength(2);
    }

    expect(blocks[2].type).toBe("table");
    if (blocks[2].type === "table") {
      expect(blocks[2].headers).toHaveLength(3);
      expect(blocks[2].rows).toHaveLength(2);
      expect(blocks[2].rows[1]).toHaveLength(3);
      expect(blocks[2].rows[1][2]).toEqual([{ type: "text", value: "" }]);
    }

    expect(blocks[3].type).toBe("list");
    if (blocks[3].type === "list") {
      expect(blocks[3].ordered).toBe(true);
      expect(blocks[3].items).toHaveLength(2);
    }

    expect(blocks[4].type).toBe("code");
    if (blocks[4].type === "code") {
      expect(blocks[4].language).toBe("ts");
      expect(blocks[4].code).toBe("const ready = true;");
    }
  });
});

import type { ExtendedRecordMap } from "notion-types";
import { describe, expect, it } from "vitest";
import { highlightCode } from "./highlight-code";

function article(language: string, source: string) {
    return {
        block: {
            sample: {
                value: {
                    id: "sample",
                    type: "code",
                    properties: { language: [[language]], title: [[source]] },
                },
            },
        },
    } as unknown as ExtendedRecordMap;
}

describe("article highlighting", () => {
    it("indexes the original text across unicode and newlines and includes both themes", async () => {
        const source = 'const name = "中文 😀";\n\nconst count = 2;';
        const { sample } = await highlightCode(article("TypeScript", source));
        const keywords = sample.runs.filter(([start, end]) => source.slice(start, end) === "const");
        expect(keywords).toHaveLength(2);
        const index = keywords[0][2];
        expect(keywords[1][2]).toBe(index);
        expect(sample.styles[index]).toMatchObject({
            color: expect.any(String),
            "--shiki-dark": expect.any(String),
        });
        expect(JSON.stringify(sample)).not.toContain("中文");
    });
    it.each(["Plain Text", "unknown-language"])("keeps %s as unstyled text", async (lang) => {
        expect(await highlightCode(article(lang, "<script>"))).toEqual({});
    });
});

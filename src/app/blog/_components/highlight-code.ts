import type { BundledLanguage } from "shiki";
import type { ExtendedRecordMap } from "notion-types";
import { getBlockTitle, getBlockValue } from "notion-utils";
import type { CSSProperties } from "react";

export type Highlights = Record<
    string,
    {
        styles: CSSProperties[];
        runs: [start: number, end: number, style: number][];
    }
>;

// The cached article already includes the source. Only serialize style ranges.
export async function highlightCode(map: ExtendedRecordMap): Promise<Highlights> {
    const result: Highlights = {};
    for (const entry of Object.values(map.block)) {
        const block = getBlockValue(entry);
        if (block?.type !== "code") continue;
        const lang = (block.properties?.language?.[0]?.[0] || "typescript").toLowerCase();
        if (["plain text", "plaintext", "text"].includes(lang)) continue;
        const { codeToTokens, bundledLanguages } = await import("shiki");
        if (!Object.hasOwn(bundledLanguages, lang)) continue;
        try {
            const { tokens } = await codeToTokens(getBlockTitle(block, map), {
                lang: lang as BundledLanguage,
                themes: { light: "material-theme-lighter", dark: "material-theme-darker" },
            });
            const styles: (CSSProperties & { "--shiki-dark": string })[] = [];
            const runs: Highlights[string]["runs"] = [];
            const indexes = new Map<string, number>();
            for (const line of tokens) {
                for (const token of line) {
                    const style = token.htmlStyle;
                    if (!style || !token.content.trim()) continue;
                    const key = JSON.stringify(style);
                    let index = indexes.get(key);
                    if (index === undefined) {
                        index = styles.length;
                        indexes.set(key, index);
                        styles.push({
                            color: style.color,
                            "--shiki-dark": style["--shiki-dark"],
                            fontStyle: style["font-style"],
                            fontWeight: style["font-weight"],
                            textDecoration: style["text-decoration"],
                        });
                    }
                    runs.push([token.offset, token.offset + token.content.length, index]);
                }
            }
            result[block.id] = { styles, runs };
        } catch (error) {
            console.warn("Rendering code without highlighting", block.id, error);
        }
    }
    return result;
}

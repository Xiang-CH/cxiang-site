"use client";

import { createContext, useContext, useEffect, useRef, useState, Fragment } from "react";
import { Copy, Check } from "lucide-react";
import { Text, useNotionContext } from "react-notion-x";
import type { CodeBlock } from "notion-types";
import { getBlockTitle } from "notion-utils";
import type { Highlights } from "./highlight-code";

export const HighlightsContext = createContext<Highlights>({});

export function ArticleCode({ block }: { block: CodeBlock }) {
    const { recordMap } = useNotionContext();
    const source = getBlockTitle(block, recordMap);
    const highlight = useContext(HighlightsContext)[block.id];
    const [status, setStatus] = useState("Copy");
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    async function copy() {
        try {
            await navigator.clipboard.writeText(source);
            setStatus("Copied");
        } catch {
            setStatus("Copy failed");
        }
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setStatus("Copy"), 1500);
    }
    const caption = block.properties?.caption;
    return (
        <figure className="relative my-1 w-full min-w-0 text-[85%]">
            <button
                type="button"
                onClick={copy}
                aria-live="polite"
                className="absolute right-2.5 top-3 z-1 inline-flex items-center gap-1 rounded border bg-background/90 px-1.5 py-1 text-xs text-muted-foreground hover:text-foreground"
            >
                {status === "Copied" ? <Check size={14} /> : <Copy size={14} />}
                {status}
            </button>
            <pre className="shiki m-0 overflow-auto bg-[#fafafa] text-[#90a4ae] [--shiki-dark-bg:#212121] [--shiki-dark:#eeffff]">
                <code>
                    {highlight?.runs.map(([start, end, index], i, runs) => (
                        <Fragment key={start}>
                            {source.slice(i ? runs[i - 1][1] : 0, start)}
                            <span style={highlight.styles[index]}>{source.slice(start, end)}</span>
                        </Fragment>
                    ))}
                    {source.slice(highlight?.runs.at(-1)?.[1] ?? 0)}
                </code>
            </pre>
            {caption && (
                <figcaption className="pt-1.5 text-sm text-muted-foreground">
                    <Text value={caption} block={block} />
                </figcaption>
            )}
        </figure>
    );
}

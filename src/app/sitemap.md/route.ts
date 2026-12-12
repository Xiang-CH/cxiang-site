import { connection } from "next/server";
import { canonicalLinkHeaderForPath, estimateTokens } from "@/lib/llms";
import { buildSitemapMarkdown } from "@/lib/llms-notion";

export async function GET() {
    await connection();
    const body = await buildSitemapMarkdown();

    return new Response(body, {
        status: 200,
        headers: {
            "Content-Type": "text/markdown; charset=utf-8",
            "x-markdown-tokens": String(estimateTokens(body)),
            "Cache-Control": "private, no-store",
            Link: canonicalLinkHeaderForPath("/sitemap.xml"),
        },
    });
}

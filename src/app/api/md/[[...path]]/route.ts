import { connection } from "next/server";
import { htmlPathnameFromMarkdown } from "@/lib/markdown-path";
import {
    buildMarkdownForPath,
    canonicalLinkHeaderForPath,
    markdownResponse,
    resolveLocale,
} from "@/lib/llms";

// Checking expired tags during static regeneration reads Date.now() in Next 16.2.
// Keep the tagged builders cached, but resolve publication status at request time.
export async function GET(_request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
    await connection();
    const { path } = await params;
    const pathname = path && path.length > 0 ? `/${path.join("/")}` : "/";
    const locale = resolveLocale(pathname);
    const canonicalPathname = htmlPathnameFromMarkdown(pathname);

    const includesBlogContent = path?.some(
        (part) => part === "blog" || part === "blogs" || part === "sitemap"
    );

    const result = await buildMarkdownForPath(pathname, locale);

    if (result.kind === "notFound") {
        return new Response("Not Found", {
            status: 404,
            headers: {
                "Content-Type": "text/plain; charset=utf-8",
                "Cache-Control": "private, no-store",
                Vary: "Accept",
                Link: canonicalLinkHeaderForPath(canonicalPathname),
            },
        });
    }

    if (result.kind === "redirect") {
        // A relative Location preserves the request host.
        return new Response("Moved Permanently", {
            status: 301,
            headers: { Location: result.to, "Cache-Control": "private, no-store" },
        });
    }

    const response = markdownResponse(result.body, { canonicalPathname });
    if (includesBlogContent) response.headers.set("Cache-Control", "private, no-store");
    return response;
}

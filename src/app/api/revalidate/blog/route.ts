import { revalidateTag } from "next/cache";
import { type NextRequest } from "next/server";
import { CACHE_TAGS, getBlogTag, revalidateContentTag } from "@/lib/cache-tags";
import { getPublishedSlug } from "@/lib/notion";
import { isAuthorized } from "../_auth";

function normalizePageId(value: string) {
    const id = value.trim().toLowerCase();
    if (/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) return id;
    if (!/^[0-9a-f]{32}$/.test(id)) return null;
    return [id.slice(0, 8), id.slice(8, 12), id.slice(12, 16), id.slice(16, 20), id.slice(20)].join(
        "-"
    );
}

function invalidRequest() {
    return Response.json(
        { revalidated: false, message: "Invalid revalidation payload" },
        { status: 400 }
    );
}

export async function POST(request: NextRequest) {
    if (!isAuthorized(request)) {
        return Response.json({ revalidated: false, message: "Unauthorized" }, { status: 401 });
    }

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) return invalidRequest();

    const id = "id" in body && typeof body.id === "string" ? normalizePageId(body.id) : null;
    const slug = "slug" in body && typeof body.slug === "string" ? body.slug.trim() : "";
    if (("id" in body && !id) || ("slug" in body && !slug)) return invalidRequest();

    // Only an explicit {} requests a full refresh. Prefer the stable ID after a rename.
    const all = Object.keys(body).length === 0;
    if (!all && !id && !slug) return invalidRequest();
    const resolvedSlug = all ? null : await getPublishedSlug(id, slug);

    if (!resolvedSlug) {
        // An unpublished page is absent from the live index. Expire every representation
        // before the next reader, including old slugs and Markdown mirrors.
        const tags = [CACHE_TAGS.blogs, CACHE_TAGS.blogSlugs, CACHE_TAGS.sitemap];
        for (const tag of tags) revalidateTag(tag, { expire: 0 });
        return Response.json({ revalidated: true, tags });
    }

    const tag = getBlogTag(resolvedSlug);
    revalidateContentTag(tag);
    revalidateContentTag(CACHE_TAGS.blogSlugs);
    return Response.json({ revalidated: true, tag, slug: resolvedSlug });
}

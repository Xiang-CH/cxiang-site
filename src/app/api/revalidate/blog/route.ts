import { type NextRequest } from "next/server";
import { CACHE_TAGS, getBlogTag, revalidateContentTag } from "@/lib/cache-tags";
import { getSlugById } from "@/lib/notion";
import { isAuthorized } from "../_auth";

type RevalidateBody = {
    slug?: string;
    id?: string;
};

export async function POST(request: NextRequest) {
    if (!isAuthorized(request)) {
        return Response.json({ revalidated: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as RevalidateBody | null;
    const requestedSlug = typeof body?.slug === "string" ? body.slug.trim() : "";
    const requestedId = typeof body?.id === "string" ? body.id.trim() : "";
    const resolvedSlug =
        requestedSlug || (requestedId ? await getSlugById(requestedId, { fresh: true }) : null);

    // An unpublished page disappears from the live index before its webhook arrives.
    const isNotionPageId = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(requestedId);
    if (!resolvedSlug && ((!body?.slug && !body?.id) || isNotionPageId)) {
        const tags = [CACHE_TAGS.blogs, CACHE_TAGS.blogSlugs, CACHE_TAGS.sitemap];
        for (const tag of tags) {
            revalidateContentTag(tag);
        }
        return Response.json({ revalidated: true, tags });
    }

    if (!resolvedSlug) {
        return Response.json(
            { revalidated: false, message: "Invalid slug or ID" },
            { status: 400 }
        );
    }

    const tag = getBlogTag(resolvedSlug);
    revalidateContentTag(tag);
    revalidateContentTag(CACHE_TAGS.blogSlugs);

    return Response.json({
        revalidated: true,
        tag,
        slug: resolvedSlug,
    });
}

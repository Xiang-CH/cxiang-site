import { revalidateTag } from "next/cache";

export const CACHE_TAGS = {
    blogs: "content:blogs",
    blogSlugs: "content:blogs:slugs",
    blogStats: "content:blog-stats",
    projects: "content:projects",
    sitemap: "content:sitemap",
    llms: "content:llms",
} as const;

export function getBlogTag(slug: string) {
    return `content:blog:${slug}`;
}

export function revalidateContentTag(tag: string) {
    // Mark content stale for background regeneration. Expiring a tag makes
    // Next 16.2 read the clock during static Route Handler regeneration.
    revalidateTag(tag, {});
}

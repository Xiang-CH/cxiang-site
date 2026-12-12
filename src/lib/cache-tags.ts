import { revalidateTag } from "next/cache";

export const CACHE_TAGS = {
    blogs: "content:blogs",
    blogSlugs: "content:blogs:slugs",
    blogStats: "content:blog-stats",
    projects: "content:projects",
    photos: "content:photos",
    sitemap: "content:sitemap",
    llms: "content:llms",
} as const;

export function getBlogTag(slug: string) {
    return `content:blog:${slug}`;
}

export function revalidateContentTag(tag: string) {
    // Ordinary edits can refresh in the background. Unpublishes expire immediately.
    revalidateTag(tag, {});
}

/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import { Client, type QueryDataSourceResponse } from "@notionhq/client";
import { NotionAPI } from "notion-client";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS, getBlogTag } from "./cache-tags";
import { getRecordMapReadTimeMinutes } from "./read-time";

const notionSecret = process.env.NOTION_SECRET;
const projectsDataSourceId = process.env.NOTION_PROJECTS_DATA_SOURCE_ID;
const blogDataSourceId = process.env.NOTION_BLOG_DATA_SOURCE_ID;

/** When false, Notion clients are not created and data helpers return empty stubs (e.g. `next build` without secrets). */
export const isNotionConfigured = Boolean(notionSecret && projectsDataSourceId && blogDataSourceId);

const notion = isNotionConfigured
    ? new Client({
          auth: notionSecret,
      })
    : null;

const api = isNotionConfigured
    ? new NotionAPI({
          authToken: notionSecret,
      })
    : null;

function emptyDataSourceQuery(): QueryDataSourceResponse {
    return {
        type: "page_or_data_source",
        page_or_data_source: {},
        object: "list",
        results: [],
        has_more: false,
        next_cursor: null,
    } as QueryDataSourceResponse;
}

export async function getProjects() {
    "use cache";
    cacheLife({ stale: 300, revalidate: 900, expire: 3600 });
    cacheTag(CACHE_TAGS.projects);

    if (!notion) {
        return emptyDataSourceQuery();
    }
    return notion.dataSources.query({
        data_source_id: projectsDataSourceId!,
        filter: {
            property: "Archieve",
            checkbox: {
                equals: false,
            },
        },
        sorts: [
            {
                property: "Date",
                direction: "descending",
            },
        ],
    });
}

async function queryBlogs() {
    if (!notion) {
        return emptyDataSourceQuery();
    }
    return notion.dataSources.query({
        data_source_id: blogDataSourceId!,
        filter: { property: "Live", checkbox: { equals: true } },
        sorts: [
            {
                property: "Publish Date",
                direction: "descending",
            },
        ],
    });
}

export async function getBlogMetadata(id: string, slug: string) {
    "use cache";
    cacheLife({ stale: 300, revalidate: 900, expire: 3600 });
    cacheTag(CACHE_TAGS.blogs, getBlogTag(slug));

    if (!id) {
        throw new Error("Blog ID is required");
    }
    if (!notion) {
        throw new Error("Notion is not configured (missing NOTION_SECRET or data source IDs)");
    }

    return notion.pages.retrieve({
        page_id: id,
    });
}

export async function getBlog(id: string, slug: string) {
    "use cache";
    cacheLife({ stale: 300, revalidate: 900, expire: 3600 });
    cacheTag(CACHE_TAGS.blogs, getBlogTag(slug));

    if (!id) {
        throw new Error("Blog ID is required");
    }
    if (!api) {
        return null;
    }

    return api.getPage(id);
}

export async function getBlogReadTime(id: string, slug: string) {
    "use cache";
    cacheLife("days");
    cacheTag(CACHE_TAGS.blogs, getBlogTag(slug));

    const page = await getBlog(id, slug);
    return page ? getRecordMapReadTimeMinutes(page) : null;
}

export type PostMeta = {
    id: string;
    title: string;
    slug: string;
    date?: string;
    previousSlugs: string[];
};

// Normalize a string into a URL-safe slug
function slugifyTitle(title: string): string {
    if (!title) return "post";
    // Unicode normalize and strip diacritics
    let s = title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    s = s.trim().toLowerCase();
    s = s.replace(/\s+/g, "-"); // whitespace -> hyphen
    s = s.replace(/[^a-z0-9-]/g, ""); // strip unsafe
    s = s.replace(/-+/g, "-").replace(/^-+|-+$/g, ""); // collapse and trim hyphens
    return s || "post";
}

function shortIdFromPageId(id: string): string {
    return (id || "").replace(/-/g, "").slice(0, 8) || "post";
}

// Attempt to read a string value from a Notion property that could be title or rich_text
function readStringProperty(prop: any): string | undefined {
    if (!prop) return undefined;
    try {
        if (prop.type === "title") {
            const text = prop.title?.[0]?.plain_text;
            return typeof text === "string" && text.length > 0 ? text : undefined;
        }
        if (prop.type === "rich_text") {
            const all = (prop.rich_text || [])
                .map((t: any) => t?.plain_text)
                .filter((v: any) => typeof v === "string" && v.length > 0);
            if (all.length > 0) return all.join(" ");
        }
        if (prop.type === "url") {
            return typeof prop.url === "string" && prop.url.length > 0 ? prop.url : undefined;
        }
        if (prop.type === "select") {
            const name = prop.select?.name;
            return typeof name === "string" && name.length > 0 ? name : undefined;
        }
    } catch {
        // ignore
    }
    return undefined;
}

function readPreviousSlugsProperty(prop: any): string[] | undefined {
    if (!prop) return undefined;
    try {
        // Support multi_select type: use option names
        if (prop.type === "multi_select") {
            const arr = (prop.multi_select || [])
                .map((o: any) => o?.name)
                .filter((v: any) => typeof v === "string" && v.length > 0);
            if (arr.length > 0) return arr;
        }
        // Support rich_text: concatenate and split by comma/newline
        if (prop.type === "rich_text") {
            const raw = (prop.rich_text || [])
                .map((t: any) => t?.plain_text)
                .filter((v: any) => typeof v === "string" && v.length > 0)
                .join(" ");
            if (raw) {
                const list = raw
                    .split(/[,;\n]/g)
                    .map((s: string) => s.trim())
                    .filter((s: string) => s.length > 0);
                if (list.length > 0) return list;
            }
        }
    } catch {
        // ignore
    }
    return undefined;
}

/**
 * Fetch all posts metadata (id, title, slug, date, previousSlugs)
 * - Slug precedence:
 *   1) Notion property "Slug" if present and non-empty (normalized with slugifyTitle constraints)
 *   2) slugifyTitle(Title)
 * - Duplicate handling: suffix later duplicates with "-{shortId}" (first 8 chars of page id without dashes)
 */
function readPostMetas(blogs: QueryDataSourceResponse): PostMeta[] {
    const metas: PostMeta[] = [];
    const usedSlugs = new Set<string>();

    for (const item of blogs.results) {
        if (!item || item.object !== "page" || !("properties" in item)) continue;
        const page: any = item;

        const title = readStringProperty(page.properties?.Title) ?? "Untitled";

        // Prefer explicit "Slug" property if available
        const explicitSlugRaw = readStringProperty(page.properties?.Slug);

        const candidateSlug = slugifyTitle(explicitSlugRaw ?? title);

        let finalSlug = candidateSlug;
        if (usedSlugs.has(finalSlug)) {
            finalSlug = `${candidateSlug}-${shortIdFromPageId(page.id)}`;
        }
        usedSlugs.add(finalSlug);

        // Previous Slugs if present
        const previousSlugs = readPreviousSlugsProperty(page.properties?.["Previous Slugs"]) ?? [];

        // Date
        let date: string | undefined;
        const dateProp = page.properties?.["Publish Date"] ?? page.properties?.Date;
        if (dateProp?.type === "date") {
            date = dateProp.date?.start ?? undefined;
        }
        // Fallbacks from Notion page timestamps
        if (!date) {
            date = page.created_time ?? page.last_edited_time ?? undefined;
        }

        metas.push({
            id: page.id,
            title,
            slug: finalSlug,
            date,
            previousSlugs,
        });
    }

    return metas;
}

export async function getBlogIndex() {
    "use cache";
    cacheLife({ stale: 300, revalidate: 900, expire: 3600 });
    cacheTag(CACHE_TAGS.blogs, CACHE_TAGS.blogSlugs);

    const response = await queryBlogs();
    const metas = readPostMetas(response);
    return { response, metas, byId: new Map(metas.map((post) => [post.id, post])) };
}

export async function getAllPostsMeta(): Promise<PostMeta[]> {
    return (await getBlogIndex()).metas;
}

export async function getPostBySlug(slug: string): Promise<PostMeta | null> {
    const { metas } = await getBlogIndex();
    return (
        metas.find((post) => post.slug === slug) ??
        metas.find((post) => post.previousSlugs.includes(slug)) ??
        null
    );
}

export async function getSlugById(id: string): Promise<string | null> {
    return (await getBlogIndex()).byId.get(id)?.slug ?? null;
}

// Webhooks must check publication against Notion, never the pre-webhook cache.
export async function getPublishedSlug(id: string | null, slug: string): Promise<string | null> {
    const posts = readPostMetas(await queryBlogs());
    return posts.find((post) => (id ? post.id === id : post.slug === slug))?.slug ?? null;
}

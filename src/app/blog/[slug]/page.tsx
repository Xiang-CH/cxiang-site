import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cacheLife, cacheTag } from "next/cache";
import {
    getBlog,
    getBlogMetadata,
    getPostBySlug,
    getAllPostsMeta,
    getSlugById,
} from "@/lib/notion";
import { getBlogTag } from "@/lib/cache-tags";
import NotionPageClient from "../_components/notion-page-client";
import { BlogPostShell } from "../_components/blog-post-shell";
import { BlogStatsServer } from "../_components/blog-stats-server";
import "react-notion-x/src/styles.css";
import { type Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { type PageObjectResponse } from "@notionhq/client";
import { type ExtendedRecordMap } from "notion-types";
import { Suspense, type ReactNode } from "react";
import { Toaster } from "sonner";
import { getRecordMapReadTimeMinutes } from "@/lib/read-time";
import BreadcrumbJsonLd from "@/components/breadcrumb-json-ld";
import { BREADCRUMB_SITE_URL } from "@/lib/breadcrumb-json-ld";
import { BlogPosting, WithContext } from "schema-dts";
import {
    BLOG_DESCRIPTION_FALLBACK,
    SITE_AUTHOR,
    SITE_NAME,
    absoluteUrl,
    createPageMetadata,
} from "@/lib/seo";

/** Reserved slug so Cache Components builds never return an empty `generateStaticParams` (e.g. no Notion at build time). */
const BUILD_PLACEHOLDER_BLOG_SLUG = "__build_placeholder__";

export async function generateStaticParams() {
    // Prebuild slugs for ISR; if dataset is large, consider reducing this or relying on dynamic rendering.
    const metas = await getAllPostsMeta();
    if (metas.length === 0) {
        return [{ slug: BUILD_PLACEHOLDER_BLOG_SLUG }];
    }
    return metas.map((m) => ({ slug: m.slug }));
}

type Props = {
    params: Promise<{ slug: string }>;
};

const META_DESCRIPTION_MAX_LENGTH = 160;

/** Notion date properties are often YYYY-MM-DD; add UTC so schema gets a timezone. */
function normalizeNotionDateTime(value: string): string {
    const v = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
        return `${v}T00:00Z`;
    }
    return v;
}

function getPostDates(post: PageObjectResponse) {
    const publishedRaw =
        post.properties["Publish Date"]?.type === "date"
            ? (post.properties["Publish Date"].date?.start ?? post.created_time)
            : post.created_time;

    const modifiedRaw = post.last_edited_time ?? publishedRaw;

    return {
        publishedTime: normalizeNotionDateTime(publishedRaw),
        modifiedTime: normalizeNotionDateTime(modifiedRaw),
    };
}

function toMetaDescription(text: string, maxLength = META_DESCRIPTION_MAX_LENGTH): string {
    const normalized = text.replace(/\s+/g, " ").trim();
    if (!normalized) return BLOG_DESCRIPTION_FALLBACK;
    if (normalized.length <= maxLength) return normalized;

    const clipped = normalized.slice(0, maxLength - 3);
    const safe = clipped.slice(0, clipped.lastIndexOf(" ")).trim();
    return `${safe || clipped}...`;
}

type NotionTextLikeBlock = {
    properties?: {
        title?: unknown;
    };
};

function getBlockValue(
    box: ExtendedRecordMap["block"][string] | undefined
): NotionTextLikeBlock | undefined {
    if (!box) return undefined;

    const candidate = box.value as {
        value?: NotionTextLikeBlock;
        properties?: NotionTextLikeBlock["properties"];
    };
    if (candidate && "value" in candidate && candidate.value) {
        return candidate.value;
    }

    return box.value as NotionTextLikeBlock;
}

function getTitleTextFromRecordMap(recordMap: ExtendedRecordMap): string {
    const blocks = Object.values(recordMap.block || {});
    for (const blockBox of blocks) {
        const block = getBlockValue(blockBox);
        const titleDecorations = block?.properties?.title;
        if (!Array.isArray(titleDecorations) || titleDecorations.length === 0) continue;

        const title = titleDecorations
            .map((segment) =>
                Array.isArray(segment) && typeof segment[0] === "string" ? segment[0] : ""
            )
            .join("")
            .trim();

        if (title.length > 0) return title;
    }

    return "";
}

function getExcerptFromRecordMap(recordMap: ExtendedRecordMap): string {
    const snippets: string[] = [];
    let seenChars = 0;

    for (const blockBox of Object.values(recordMap.block || {})) {
        const block = getBlockValue(blockBox);
        const titleDecorations = block?.properties?.title;
        if (!Array.isArray(titleDecorations) || titleDecorations.length === 0) continue;

        const text = titleDecorations
            .map((segment) =>
                Array.isArray(segment) && typeof segment[0] === "string" ? segment[0] : ""
            )
            .join("")
            .replace(/\s+/g, " ")
            .trim();

        if (!text) continue;

        snippets.push(text);
        seenChars += text.length + 1;
        if (seenChars >= META_DESCRIPTION_MAX_LENGTH * 2) break;
    }

    return toMetaDescription(snippets.join(" "));
}

const getPostSeoData = async (slug: string) => {
    "use cache";
    cacheLife("max");

    const post = await getPostBySlug(slug);
    if (!post) {
        return null;
    }

    cacheTag(getBlogTag(post.slug));
    if (post.slug !== slug) {
        cacheTag(getBlogTag(slug));
    }

    const [recordMap, notionPage] = await Promise.all([
        getBlog(post.id, post.slug),
        getBlogMetadata(post.id, post.slug) as Promise<PageObjectResponse>,
    ]);

    if (!recordMap) {
        return null;
    }

    const title =
        (notionPage?.properties.Title?.type === "title" &&
            notionPage.properties.Title.title[0]?.plain_text) ||
        post.title ||
        getTitleTextFromRecordMap(recordMap) ||
        "Blog Post";

    const notionAbstract =
        notionPage?.properties.Abstract?.type === "rich_text"
            ? notionPage.properties.Abstract.rich_text[0]?.plain_text || ""
            : "";

    const description = notionAbstract
        ? toMetaDescription(notionAbstract)
        : getExcerptFromRecordMap(recordMap);

    const coverImage =
        notionPage?.cover?.type === "external"
            ? notionPage.cover.external.url
            : notionPage?.cover?.type === "file"
              ? notionPage.cover.file.url
              : "https://cdn.cxiang.site/default-og-image.jpg";

    const { publishedTime, modifiedTime } = getPostDates(notionPage);
    const readTimeMinutes = getRecordMapReadTimeMinutes(recordMap);

    return {
        post,
        recordMap,
        title,
        description,
        coverImage,
        publishedTime,
        modifiedTime,
        readTimeMinutes,
    };
};

/**
 * Generates SEO metadata for a blog post route.
 *
 * @param params - Route parameters containing the requested blog post slug.
 * @returns Metadata for the blog post, or fallback metadata when the slug is unavailable or the post cannot be found.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const slug = (await params).slug;
    if (slug === BUILD_PLACEHOLDER_BLOG_SLUG) {
        return createPageMetadata({
            title: "Blog",
            description: BLOG_DESCRIPTION_FALLBACK,
            pathname: "/blog",
        });
    }
    const seoData = await getPostSeoData(slug);

    if (!seoData) {
        // Let the page render a 404
        return createPageMetadata({
            title: "Blog Post Not Found",
            description: BLOG_DESCRIPTION_FALLBACK,
            pathname: "/blog",
        });
    }

    return createPageMetadata({
        title: seoData.title,
        description: seoData.description,
        pathname: `/blog/${seoData.post.slug}`,
        openGraphType: "article",
        images: [seoData.coverImage],
        publishedTime: seoData.publishedTime,
        modifiedTime: seoData.modifiedTime,
        articleAuthors: [SITE_AUTHOR],
    });
}

/**
 * Renders the blog post page for the requested slug.
 *
 * @param params - Route parameters containing the blog post slug
 * @returns The rendered blog post page with its statistics
 */
export default async function BlogBySlug({ params }: Props) {
    const slug = (await params).slug;

    if (slug === BUILD_PLACEHOLDER_BLOG_SLUG) {
        notFound();
    }

    return (
        <CachedBlogBySlug
            slug={slug}
            stats={
                <Suspense fallback={null}>
                    <BlogStatsServer slug={slug} />
                </Suspense>
            }
        />
    );
}

/**
 * Renders a blog post page with canonical URL handling, metadata, and structured data.
 *
 * @param slug - The requested blog post slug or legacy identifier
 * @param stats - Blog statistics content to display with the post
 * @returns The rendered blog post page
 */
async function CachedBlogBySlug({ slug, stats }: { slug: string; stats: ReactNode }) {
    "use cache";
    cacheLife("max");

    // Legacy: if the path segment is actually an id, redirect to its canonical slug
    const legacySlug = await getSlugById(slug);
    if (legacySlug) {
        redirect(`/blog/${legacySlug}`);
    }

    const seoData = await getPostSeoData(slug);
    if (!seoData) {
        notFound();
    }

    // If the provided slug is a previous slug or otherwise not the current one, redirect to the canonical slug
    if (seoData.post.slug !== slug) {
        redirect(`/blog/${seoData.post.slug}`);
    }

    cacheTag(getBlogTag(slug));
    const canonical = absoluteUrl(`/blog/${seoData.post.slug}`);

    const blogJsonLd: WithContext<BlogPosting> = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: seoData.title,
        description: seoData.description,
        url: canonical,
        mainEntityOfPage: canonical,
        image: seoData.coverImage,
        datePublished: seoData.publishedTime,
        dateModified: seoData.modifiedTime,
        timeRequired: `PT${seoData.readTimeMinutes}M`,
        author: {
            "@type": "Person",
            name: SITE_AUTHOR,
            url: absoluteUrl("/"),
        },
        publisher: {
            "@type": "Person",
            name: SITE_NAME,
            url: absoluteUrl("/"),
        },
    };

    return (
        <div className="w-full h-full flex flex-col justify-start items-stretch">
            <BreadcrumbJsonLd
                entries={[
                    { name: "Home", item: BREADCRUMB_SITE_URL },
                    { name: "Blog", item: `${BREADCRUMB_SITE_URL}/blog` },
                    { name: seoData.title },
                ]}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(blogJsonLd),
                }}
            />
            <Link
                href="/blog"
                className="flex items-center gap-2 py-6 text-primary font-mono text-sm w-fit hover:underline"
            >
                <ArrowLeft size={16} /> Blog
            </Link>
            <div className="relative left-1/2 w-screen max-w-none -translate-x-1/2">
                <BlogPostShell slug={seoData.post.slug}>
                    <NotionPageClient
                        recordMap={seoData.recordMap}
                        slug={seoData.post.slug}
                        publishDate={seoData.publishedTime}
                        readTimeMinutes={seoData.readTimeMinutes}
                        stats={stats}
                    />
                </BlogPostShell>
            </div>
            <Toaster />
        </div>
    );
}

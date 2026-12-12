import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { revalidateTag } from "next/cache";
import { POST } from "./route";

const getPublishedSlug = vi.hoisted(() => vi.fn());
vi.mock("@/lib/notion", () => ({ getPublishedSlug }));
vi.mock("@/lib/cache-tags", () => import("../../../../lib/cache-tags"));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));

const id = "01234567-89ab-4cde-8123-456789abcdef";
const compact = id.replaceAll("-", "").toUpperCase();

function post(body: string, secret = "test") {
    return POST(
        new NextRequest("https://example.com/api/revalidate/blog", {
            method: "POST",
            headers: { "x-revalidate-secret": secret },
            body,
        })
    );
}

describe("blog revalidation", () => {
    beforeEach(() => {
        vi.stubEnv("BLOG_REVALIDATION_SECRET", "test");
        getPublishedSlug.mockResolvedValue(null);
    });

    afterEach(() => {
        vi.resetAllMocks();
        vi.unstubAllEnvs();
    });

    it("checks authorization before looking up the post", async () => {
        expect((await post("{}", "wrong")).status).toBe(401);
        expect(getPublishedSlug).not.toHaveBeenCalled();
        expect(revalidateTag).not.toHaveBeenCalled();
    });

    it.each(["", "{", "null", "[]", "false", '{"other":1}', '{"id":"bad"}', '{"slug":" "}'])(
        "rejects invalid payload %j without invalidation",
        async (body) => {
            expect((await post(body)).status).toBe(400);
            expect(getPublishedSlug).not.toHaveBeenCalled();
            expect(revalidateTag).not.toHaveBeenCalled();
        }
    );

    it.each([{ id }, { id: compact }, { slug: "old" }, { id, slug: "old" }, {}])(
        "expires HTML and Markdown dependencies immediately for removal or full refresh %j",
        async (payload) => {
            expect((await post(JSON.stringify(payload))).status).toBe(200);
            if ("id" in payload || "slug" in payload) {
                expect(getPublishedSlug).toHaveBeenCalledWith(
                    "id" in payload ? id : null,
                    payload.slug ?? ""
                );
            } else {
                expect(getPublishedSlug).not.toHaveBeenCalled();
            }
            for (const tag of ["content:blogs", "content:blogs:slugs", "content:sitemap"]) {
                expect(revalidateTag).toHaveBeenCalledWith(tag, { expire: 0 });
            }
        }
    );

    it("refreshes live edits in the background using the canonical slug", async () => {
        getPublishedSlug.mockResolvedValue("current");
        const response = await post(JSON.stringify({ id: compact, slug: "old" }));
        expect(response.status).toBe(200);
        expect(getPublishedSlug).toHaveBeenCalledWith(id, "old");
        expect(revalidateTag).toHaveBeenCalledWith("content:blog:current", {});
        expect(revalidateTag).toHaveBeenCalledWith("content:blogs:slugs", {});
        expect(revalidateTag).toHaveBeenCalledTimes(2);
    });
});

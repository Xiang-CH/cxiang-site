import { type NextRequest } from "next/server";
import { CACHE_TAGS, revalidateContentTag } from "@/lib/cache-tags";
import { isAuthorized } from "../_auth";

export async function POST(request: NextRequest) {
    if (!isAuthorized(request)) {
        return Response.json({ revalidated: false, message: "Unauthorized" }, { status: 401 });
    }

    revalidateContentTag(CACHE_TAGS.projects);

    return Response.json({
        revalidated: true,
    });
}

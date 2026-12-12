import { connection } from "next/server";
import { estimateTokens } from "@/lib/llms";
import { buildLlmsIndex } from "@/lib/llms-notion";

export async function GET() {
    await connection();
    const body = await buildLlmsIndex();
    return new Response(body, {
        status: 200,
        headers: {
            // `.txt` extension => browsers display inline as plain text, but
            // the body itself is markdown per spec.
            "Content-Type": "text/plain; charset=utf-8",
            "x-markdown-tokens": String(estimateTokens(body)),
            "Cache-Control": "private, no-store",
        },
    });
}

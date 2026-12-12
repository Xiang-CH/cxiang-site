"use client";

import { usePathname } from "next/navigation";
import { GitHubLogoIcon } from "@radix-ui/react-icons";
import { MarkdownIcon } from "@/components/icons/markdown";
import { markdownMirrorPathname } from "@/lib/seo";

/**
 * Renders the site footer with copyright, Markdown, and source code links.
 *
 * @returns The footer element, or `null` for CLI routes.
 */
export default function SiteFooter() {
    const pathname = usePathname() ?? "/";
    if (pathname === "/cli" || pathname.endsWith("/cli")) return null;

    const markdownHref = markdownMirrorPathname(pathname);

    return (
        <footer className="mt-12 flex items-center justify-center px-5 sm:px-9 pb-[env(safe-area-inset-bottom)]">
            <div className="border-t py-7 text-[11px] font-mono text-muted-foreground w-full flex flex-wrap items-center gap-3 sm:gap-5 max-w-270">
                <span className="mr-auto">{"©"} 2026 Chen Xiang</span>

                <a
                    href={markdownHref}
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-primary transition-colors"
                >
                    <MarkdownIcon size={12} className="shrink-0" aria-hidden />
                    Markdown
                </a>

                <a
                    href="https://github.com/Xiang-CH/cxiang-site"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1"
                >
                    <GitHubLogoIcon width={12} />
                    Source
                </a>
            </div>
        </footer>
    );
}

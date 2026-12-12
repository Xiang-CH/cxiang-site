import { routing } from "@/i18n/routing";

export function htmlPathnameFromMarkdown(pathname: string): string {
    if (!pathname.endsWith(".md")) return pathname;
    const withoutExt = pathname.slice(0, -3) || "/";
    const defaultLocalePrefix = `/${routing.defaultLocale}`;
    if (withoutExt === defaultLocalePrefix) return "/";
    if (withoutExt.startsWith(`${defaultLocalePrefix}/`)) {
        return withoutExt.slice(defaultLocalePrefix.length) || "/";
    }
    return withoutExt;
}

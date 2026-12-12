"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { Moon, Sun, Terminal } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Mark } from "./mark";
import { locales, routing } from "@/i18n/routing";
import { getLocalePath } from "@/lib/seo";

const menuItems = [
    { href: "/", label: "Home" },
    { href: "/project", label: "Projects" },
    { href: "/blog", label: "Blog" },
] as const;
const homePaths = Object.keys(locales).flatMap((locale) => [getLocalePath(locale), `/${locale}`]);
const LAST_LOCALE_STORAGE_KEY = "last-locale";

type AppLocale = keyof typeof locales;

function isAppLocale(value: string): value is AppLocale {
    return Object.prototype.hasOwnProperty.call(locales, value);
}

function localeFromPathname(pathname: string): AppLocale | null {
    if (pathname === "/") {
        return routing.defaultLocale as AppLocale;
    }
    const segment = pathname.split("/")[1];
    return isAppLocale(segment) ? segment : null;
}

function readStoredLocale(): AppLocale | null {
    try {
        const stored = window.localStorage.getItem(LAST_LOCALE_STORAGE_KEY);
        return isAppLocale(stored ?? "") ? (stored as AppLocale) : null;
    } catch {
        return null;
    }
}

function persistLocale(locale: AppLocale): void {
    try {
        window.localStorage.setItem(LAST_LOCALE_STORAGE_KEY, locale);
    } catch {
        return;
    }
}

function subscribeToStoredLocale(onStoreChange: () => void): () => void {
    const listener = (event: StorageEvent) => {
        if (event.key === null || event.key === LAST_LOCALE_STORAGE_KEY) {
            onStoreChange();
        }
    };
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
}

/**
 * Renders the site's navigation bar and coordinates route transitions.
 *
 * The navigation bar is omitted on CLI routes and adapts its layout and active
 * link styling to the current route.
 */
export default function MenuBar() {
    const currentPath = usePathname();
    const { setTheme, resolvedTheme } = useTheme();
    const pathnameLocale = localeFromPathname(currentPath);
    const storedLocale = useSyncExternalStore(
        subscribeToStoredLocale,
        readStoredLocale,
        () => null
    );

    useEffect(() => {
        if (pathnameLocale) {
            persistLocale(pathnameLocale);
        }
    }, [pathnameLocale]);

    const homeHref = `/${pathnameLocale ?? storedLocale ?? routing.defaultLocale}`;
    const isHomeRoute = homePaths.includes(currentPath);
    const isCliRoute = currentPath === "/cli" || currentPath.endsWith("/cli");

    if (isCliRoute) return null;

    const zh = (pathnameLocale ?? storedLocale) === "zh-CN";
    return (
        <header className="mx-5 sm:mx-9">
            <div className="flex items-center justify-between max-w-270 mx-auto border-b h-17 sm:h-21">
                <Link
                    href={homeHref}
                    aria-label="Chen Xiang"
                    className="inline-flex items-center gap-2 font-semibold tracking-tight"
                >
                    <Mark />
                    <span className="hidden sm:inline">Chen Xiang</span>
                </Link>
                <nav
                    aria-label="Site"
                    className="flex items-center gap-3 sm:gap-8 text-[13px] sm:text-sm font-mono"
                >
                    {menuItems.map(({ href, label }, i) => {
                        const active = i === 0 ? isHomeRoute : currentPath.startsWith(href);
                        return (
                            <Link
                                key={href}
                                href={i === 0 ? homeHref : href}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                    "py-2 hover:text-primary transition-colors",
                                    active ? "text-primary font-semibold" : "text-muted-foreground"
                                )}
                            >
                                {zh ? ["首页", "项目", "博客"][i] : label}
                            </Link>
                        );
                    })}
                </nav>
                <div className="flex items-center gap-1 sm:gap-3">
                    <Button
                        size="icon-sm"
                        variant="ghost"
                        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                        aria-label={zh ? "切换主题" : "Toggle theme"}
                        className="cursor-pointer"
                    >
                        <Sun className="hidden dark:block" />
                        <Moon className="dark:hidden" />
                    </Button>
                    <Button
                        variant="outline"
                        asChild
                        className="h-8 px-2! shadow-none bg-transparent border-border"
                    >
                        <Link
                            href={homeHref + "/cli"}
                            aria-label={zh ? "打开终端" : "Open terminal"}
                            transitionTypes={["to-cli"]}
                        >
                            <Terminal />
                            <span className="hidden sm:inline font-mono text-xs">CLI</span>
                        </Link>
                    </Button>
                </div>
            </div>
        </header>
    );
}

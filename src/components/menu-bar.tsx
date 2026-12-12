"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { scrambleThen } from "@/lib/home-text-scramble";
import { locales, routing } from "@/i18n/routing";
import { getLocalePath } from "@/lib/seo";

const menuItems = [
    { href: "/", label: "Home" },
    { href: "/project", label: "Project" },
    { href: "/photos", label: "Photos" },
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
    const router = useRouter();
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

    return (
        <>
            <header
                style={{ viewTransitionName: "site-header" }}
                className={cn(
                    !isHomeRoute && "fixed",
                    "w-full top-0 px-4 z-10 header transition-[top] bg-background font-mono"
                )}
            >
                <div className="flex items-center h-12 max-w-215 mx-auto">
                    <Link
                        href={homeHref}
                        transitionTypes={["to-home"]}
                        id="header-name"
                        aria-label="Chen Xiang"
                        inert={isHomeRoute}
                        className={cn(
                            "inline-flex items-center transition-opacity duration-200 ease-in-out motion-reduce:transition-none",
                            isHomeRoute ? "opacity-0" : "opacity-100"
                        )}
                    >
                        <svg
                            viewBox="0 0 13 7"
                            className="w-9 text-primary fill-current"
                            aria-hidden="true"
                            shapeRendering="crispEdges"
                        >
                            <path d="M1 0h5v2H2v3h4v2H1V6H0V1h1zM7 0h2v2H7zm4 0h2v2h-2zM8 2h4v1h-1v1h1v1H8V4h1V3H8zM7 5h2v2H7zm4 0h2v2h-2z" />
                        </svg>
                    </Link>
                    <nav
                        aria-label="Main"
                        className="ml-auto flex items-center gap-4 sm:gap-7 text-sm"
                    >
                        {menuItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href === "/" ? homeHref : item.href}
                                transitionTypes={
                                    item.href === "/"
                                        ? ["to-home"]
                                        : isHomeRoute
                                          ? ["from-home"]
                                          : undefined
                                }
                                onNavigate={
                                    isHomeRoute && item.href !== "/"
                                        ? (e) => {
                                              const scope =
                                                  document.querySelector(".home-scramble-scope");
                                              if (!(scope instanceof Element)) return;
                                              e.preventDefault();
                                              scrambleThen(scope, () => {
                                                  router.push(item.href, {
                                                      transitionTypes: ["from-home"],
                                                  });
                                              });
                                          }
                                        : undefined
                                }
                                aria-current={
                                    (
                                        item.href === "/"
                                            ? isHomeRoute
                                            : currentPath.startsWith(item.href)
                                    )
                                        ? "page"
                                        : undefined
                                }
                                className="inline-flex items-center h-12 text-muted-foreground hover:text-foreground aria-[current=page]:font-bold"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                </div>
            </header>
            {!isHomeRoute ? <div className="h-12 shrink-0" aria-hidden /> : null}
        </>
    );
}

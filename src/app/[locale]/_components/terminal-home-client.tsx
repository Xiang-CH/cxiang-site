import Link from "next/link";
import { ArrowUpRight, Languages } from "lucide-react";
import { GitHubLogoIcon, LinkedInLogoIcon, InstagramLogoIcon } from "@radix-ui/react-icons";
import XTwitterIcon from "@/components/icons/twitter-icon";
import type { TerminalContent } from "./terminal-content";
import { TerminalHomeViewTransition } from "./terminal-home-view-transition";
import { Orbit } from "@/components/orbit";
export default function TerminalHomeClient({ content }: { content: TerminalContent }) {
    const zh = content.locale === "zh-CN";
    const social = [
        { name: content.links.github, href: "https://github.com/Xiang-CH", icon: GitHubLogoIcon },
        {
            name: content.links.linkedin,
            href: "https://www.linkedin.com/in/xiang-chen-62389526a/",
            icon: LinkedInLogoIcon,
        },
        {
            name: content.links.x,
            href: "https://x.com/cxiiang",
            icon: () => <XTwitterIcon size={18} color="currentColor" />,
        },
        {
            name: "Instagram",
            href: "https://www.instagram.com/chen.xiiang/",
            icon: InstagramLogoIcon,
        },
    ];
    const locale = (
        <Link
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-primary py-2"
            href={zh ? "/en" : "/zh-CN"}
            hrefLang={zh ? "en" : "zh-CN"}
            lang={zh ? "en" : "zh-CN"}
        >
            <Languages size={15} />
            {zh ? "English" : "中文"}
        </Link>
    );
    const links = (
        <div className="flex items-center gap-5">
            <a
                href="/resume"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-primary font-medium hover:underline underline-offset-4"
            >
                {content.links.resume}
                <ArrowUpRight size={17} />
            </a>
            <span className="h-4 border-l" />
            {social.slice(0, 3).map(({ name, href, icon: Icon }) => (
                <a
                    key={href}
                    href={href}
                    aria-label={name}
                    title={name}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 hover:text-primary"
                >
                    <Icon width={19} height={19} />
                </a>
            ))}
        </div>
    );
    return (
        <TerminalHomeViewTransition>
            <main>
                <section className="relative grid md:grid-cols-[1.25fr_1fr] items-center gap-2 md:gap-8 py-8 md:py-14">
                    <div>
                        <div className="flex items-center justify-between">
                            <p className="flex items-center gap-2.5 text-primary font-mono uppercase tracking-[.13em] text-xs">
                                <span className="size-2 rounded-full bg-primary" />
                                {zh ? "软件工程师" : "Software engineer"}
                            </p>
                            {locale}
                        </div>
                        <h1 className="mt-4 mb-7 text-[clamp(4.4rem,11vw,8.6rem)] leading-[.99] tracking-[-.045em] font-display">
                            {zh ? (
                                "陈想"
                            ) : (
                                <>
                                    Chen <i className="text-primary">Xiang</i>
                                </>
                            )}
                        </h1>
                        <p className="max-w-[30rem] text-lg sm:text-xl leading-relaxed tracking-[-.02em]">
                            {content.about}
                        </p>
                        <p className="text-muted-foreground leading-relaxed mt-3 max-w-[30rem]">
                            {content.stack}
                        </p>
                        <div className="mt-7">{links}</div>
                    </div>
                    <div className="w-full max-w-66 md:max-w-none mx-auto">
                        <Orbit />
                    </div>
                </section>
                <section className="grid gap-5 md:grid-cols-[1fr_2.55fr] border-t py-9">
                    <h2 className="font-display text-[2.7rem] leading-none tracking-tight">
                        <sup className="text-primary text-xs font-mono mr-3 align-top top-1">
                            01
                        </sup>
                        {content.sectionLabels.experience}
                    </h2>
                    <div className="divide-y">
                        {content.experience.map((e) => (
                            <div
                                key={e.commit}
                                className="py-5 first:pt-0 last:pb-0 flex gap-4 items-start"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex gap-2 flex-wrap items-baseline justify-between">
                                        <a
                                            className="inline-flex items-center gap-1 font-semibold text-lg hover:text-primary"
                                            href={e.website}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            {e.org}
                                            <ArrowUpRight
                                                className="text-primary shrink-0"
                                                size={16}
                                            />
                                        </a>
                                        <span className="font-mono text-xs text-muted-foreground">
                                            {e.period}
                                        </span>
                                    </div>
                                    <p className="text-sm mt-1.5 text-muted-foreground">{e.role}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
                <section className="grid gap-6 md:grid-cols-[1fr_2.55fr] border-t py-9">
                    <h2 className="font-display text-[2.7rem] leading-none tracking-tight">
                        <sup className="text-primary text-xs font-mono mr-3 align-top top-1">
                            02
                        </sup>
                        {content.sectionLabels.contact}
                    </h2>
                    <div>
                        <a
                            href="mailto:xiiang.ch@gmail.com"
                            className="inline-flex items-center gap-2 text-primary font-display text-[clamp(1.65rem,5vw,3.8rem)] leading-none hover:underline underline-offset-4"
                        >
                            xiiang.ch@gmail.com
                            <ArrowUpRight />
                        </a>
                        <div className="flex flex-wrap gap-4 text-sm mt-5">
                            {social.map(({ name, href }) => (
                                <a
                                    key={href}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:text-primary"
                                >
                                    {name}
                                </a>
                            ))}
                        </div>
                    </div>
                </section>
            </main>
        </TerminalHomeViewTransition>
    );
}

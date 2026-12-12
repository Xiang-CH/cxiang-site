import Link from "next/link";
import { ArrowUpRight, Languages } from "lucide-react";
import { GitHubLogoIcon, LinkedInLogoIcon, InstagramLogoIcon } from "@radix-ui/react-icons";
import XTwitterIcon from "@/components/icons/twitter-icon";
import type { TerminalContent } from "./terminal-content";
import { TerminalHomeViewTransition } from "./terminal-home-view-transition";
import { Highlights } from "./highlights";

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
                <section className="py-7 sm:py-11 lg:py-14">
                    <div className="flex items-center justify-between">
                        <p className="flex items-center gap-2.5 text-primary font-mono uppercase tracking-[.13em] text-xs">
                            <span className="size-2 rounded-full bg-primary" />
                            {zh ? "软件工程师" : "Software engineer"}
                        </p>
                        {locale}
                    </div>
                    <div className="grid items-center gap-4 md:grid-cols-[1.07fr_1fr] md:gap-10">
                        <div>
                            <h1 className="mt-2 mb-6 text-[clamp(4.4rem,21vw,7.6rem)] md:text-[clamp(4.5rem,10.6vw,8.35rem)] leading-[1.05] tracking-[-.045em] font-display">
                                {zh ? (
                                    <>
                                        {content.name}{" "}
                                        <i className="text-primary text-[.48em] tracking-normal">
                                            Chen Xiang
                                        </i>
                                    </>
                                ) : (
                                    <>
                                        Chen <i className="text-primary">Xiang</i>
                                    </>
                                )}
                            </h1>
                            <p className="max-w-[31rem] text-[1.06rem] sm:text-xl leading-relaxed tracking-[-.02em]">
                                {content.about}
                            </p>
                            <div className="mt-5 sm:mt-7">{links}</div>
                        </div>
                        <div className="md:pt-9">
                            <div
                                aria-hidden="true"
                                className="mx-auto w-full max-w-[31rem] aspect-[640/228] bg-primary [mask:url(/harbour.svg)_center/contain_no-repeat]"
                            />
                        </div>
                    </div>
                </section>
                <Highlights zh={zh} />
                <section className="grid gap-5 md:grid-cols-[1fr_2.55fr] border-t py-9">
                    <h2 className="font-display text-[2.7rem] leading-none tracking-tight">
                        <sup className="text-primary text-xs font-mono mr-3 align-top top-1">
                            03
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
                            04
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

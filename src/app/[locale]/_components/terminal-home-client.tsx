import Link from "next/link";
import { ArrowUpRight, Languages } from "lucide-react";
import { GitHubLogoIcon, LinkedInLogoIcon, InstagramLogoIcon } from "@radix-ui/react-icons";
import XTwitterIcon from "@/components/icons/twitter-icon";
import type { TerminalContent } from "./terminal-content";
import { TerminalHomeViewTransition } from "./terminal-home-view-transition";
import { TerminalName } from "./terminal-name";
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
                <section className="relative isolate overflow-hidden mt-6 rounded-xl border border-border bg-[#161935] text-white">
                    <div
                        aria-hidden
                        className="absolute inset-0 -z-10 bg-[url(/dusk.svg)] bg-cover bg-[77%_center] sm:bg-center"
                    />
                    <div
                        aria-hidden
                        className="absolute inset-0 -z-10 bg-linear-to-r from-[#0f132b]/95 via-[#151732]/60 to-transparent"
                    />
                    <div className="px-5 py-9 sm:px-12 sm:py-16 min-h-76 md:min-h-96 flex flex-col justify-center items-start">
                        <p className="text-[#ffcd96] font-mono tracking-widest text-xs uppercase mb-7">
                            {zh ? "软件工程师" : "Software engineer"}
                        </p>
                        <TerminalName className="font-display [text-shadow:0_4px_0_#302651]" />
                        <p className="mt-6 font-mono text-sm sm:text-base text-[#fff1db]">
                            {zh ? "陈想 · 全栈开发" : "Full stack @ HireEZ"}
                            <span className="motion-safe:animate-pulse text-[#ffbc85]"> ▮</span>
                        </p>
                    </div>
                </section>
                <div className="flex items-center justify-between gap-2 flex-wrap py-4 border-b">
                    {links}
                    {locale}
                </div>
                <section className="grid gap-4 md:grid-cols-[1fr_2.55fr] py-9">
                    <h2 className="font-mono text-primary text-lg">
                        <span aria-hidden className="mr-3">
                            ~/
                        </span>
                        {content.sectionLabels.about}
                    </h2>
                    <div className="max-w-2xl leading-7">
                        <p>{content.about}</p>
                        <p className="mt-3 text-muted-foreground">{content.stack}</p>
                    </div>
                </section>
                <section className="grid gap-5 md:grid-cols-[1fr_2.55fr] border-t py-9">
                    <h2 className="font-mono text-primary text-lg">
                        <span aria-hidden className="mr-3">
                            ~/
                        </span>
                        {content.sectionLabels.experience}
                    </h2>
                    <div className="border-l border-border ml-1">
                        {content.experience.map((e) => (
                            <div
                                key={e.commit}
                                className="relative pl-6 pb-8 last:pb-0 before:absolute before:left-[-5px] before:top-2 before:size-[9px] before:border-2 before:border-primary before:bg-background first:before:bg-primary"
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
                    <h2 className="font-mono text-primary text-lg">
                        <span aria-hidden className="mr-3">
                            ~/
                        </span>
                        {content.sectionLabels.contact}
                    </h2>
                    <div>
                        <a
                            href="mailto:xiiang.ch@gmail.com"
                            className="inline-flex items-center gap-2 text-primary font-mono text-base sm:text-2xl hover:underline underline-offset-4"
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

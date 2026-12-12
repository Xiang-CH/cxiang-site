import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Folder } from "lucide-react";
import { getPortfolioCatalog } from "@/lib/portfolio-catalog";

function IndexHeading({
    number,
    title,
    href,
    zh,
}: {
    number: string;
    title: string;
    href: string;
    zh: boolean;
}) {
    return (
        <h2>
            <Link href={href} className="group flex items-center justify-between gap-2 pb-5">
                <span className="font-display text-[2.4rem] sm:text-[2.7rem] leading-none tracking-tight">
                    <sup className="text-primary text-xs font-mono mr-3 align-top top-1">
                        {number}
                    </sup>
                    {title}
                </span>
                <span className="flex items-center gap-1 text-primary text-xs font-mono">
                    {zh ? "全部" : "View all"}
                    <ArrowRight
                        size={15}
                        className="motion-safe:transition-transform group-hover:translate-x-1"
                    />
                </span>
            </Link>
        </h2>
    );
}

export async function Highlights({ zh }: { zh: boolean }) {
    const { projects, blogPosts } = await getPortfolioCatalog();
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-14 border-t py-8 md:py-10">
            <section>
                <IndexHeading
                    number="01"
                    title={zh ? "项目" : "Projects"}
                    href="/project"
                    zh={zh}
                />
                {projects.slice(0, 3).map((project) => {
                    const href = project.landingUrl || project.url || project.repoUrl || "/project";
                    return (
                        <a
                            key={project.id}
                            href={href}
                            target={href.startsWith("http") ? "_blank" : undefined}
                            rel="noopener noreferrer"
                            className="group flex items-center gap-4 min-h-24 py-3 border-t"
                        >
                            <span className="flex shrink-0 items-center justify-center w-19 sm:w-22 aspect-[1.55] rounded-md bg-muted overflow-hidden text-primary">
                                {project.cover?.startsWith("https://cdn.cxiang.site/") ? (
                                    <Image
                                        src={project.cover}
                                        width={176}
                                        height={114}
                                        quality={40}
                                        alt=""
                                        className="size-full object-contain motion-safe:transition-transform group-hover:scale-105"
                                    />
                                ) : (
                                    <Folder size={22} />
                                )}
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block font-semibold tracking-tight group-hover:text-primary">
                                    {project.title}
                                </span>
                                <span className="line-clamp-2 text-muted-foreground text-sm mt-1">
                                    {project.abstract}
                                </span>
                            </span>
                            <ArrowUpRight size={17} className="text-primary shrink-0" />
                        </a>
                    );
                })}
            </section>
            <section>
                <IndexHeading
                    number="02"
                    title={zh ? "最近文章" : "Writing"}
                    href="/blog"
                    zh={zh}
                />
                {blogPosts.slice(0, 3).map((post) => (
                    <Link
                        className="group flex items-center justify-between gap-5 border-t py-3 min-h-24"
                        key={post.id}
                        href={"/blog/" + post.slug}
                        prefetch={false}
                    >
                        <span>
                            {post.date && (
                                <time
                                    dateTime={post.date}
                                    className="block mb-1 text-xs text-muted-foreground font-mono"
                                >
                                    {post.date.slice(0, 10)}
                                </time>
                            )}
                            <span className="font-medium leading-snug tracking-tight group-hover:text-primary">
                                {post.title}
                            </span>
                        </span>
                        <ArrowRight
                            size={17}
                            className="text-primary shrink-0 motion-safe:transition-transform group-hover:translate-x-1"
                        />
                    </Link>
                ))}
            </section>
        </div>
    );
}

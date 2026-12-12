import { PageHeading } from "@/components/page-heading";
import { cacheLife, cacheTag } from "next/cache";
import { getProjects } from "@/lib/notion";
import { type PageObjectResponse } from "@notionhq/client";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { OpenViewerLink } from "@/components/viewer";
import { GitHubLogoIcon, GlobeIcon } from "@radix-ui/react-icons";
import BreadcrumbJsonLd from "@/components/breadcrumb-json-ld";
import { BREADCRUMB_SITE_URL } from "@/lib/breadcrumb-json-ld";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { createPageMetadata } from "@/lib/seo";
import { ProjectCardTransition } from "./_components/project-card-transition";

export const metadata: Metadata = {
    ...createPageMetadata({
        title: "Projects",
        socialTitle: "Projects | Chen Xiang",
        description:
            "Selected projects built by Chen Xiang across web, product, and creative development.",
        pathname: "/project",
    }),
};

export default async function Projects() {
    "use cache";
    cacheLife("max");
    cacheTag(CACHE_TAGS.projects);
    let response;
    try {
        response = await getProjects();
    } catch (error) {
        console.error("Error fetching Projects:", error);
        return (
            <>
                <BreadcrumbJsonLd
                    entries={[{ name: "Home", item: BREADCRUMB_SITE_URL }, { name: "Projects" }]}
                />
                <div className="w-full h-full flex flex-col justify-center items-center">
                    <h1>Error</h1>
                    <p>😭Something went wrong when retrieving projects.</p>
                </div>
            </>
        );
    }

    // console.log(response)

    if (!response) {
        return (
            <>
                <BreadcrumbJsonLd
                    entries={[{ name: "Home", item: BREADCRUMB_SITE_URL }, { name: "Projects" }]}
                />
                <div className="w-full h-full flex flex-col justify-center items-center">
                    <h1>Error</h1>
                    <p>😭Something went wrong when retrieving projects.</p>
                </div>
            </>
        );
    } else if (response.results.length === 0) {
        return (
            <>
                <BreadcrumbJsonLd
                    entries={[{ name: "Home", item: BREADCRUMB_SITE_URL }, { name: "Projects" }]}
                />
                <main className="w-full">
                    <PageHeading title="Projects" />
                    <p className="py-12 text-muted-foreground">Coming soon…</p>
                </main>
            </>
        );
    }

    return (
        <>
            <BreadcrumbJsonLd
                entries={[{ name: "Home", item: BREADCRUMB_SITE_URL }, { name: "Projects" }]}
            />
            <main className="w-full">
                <PageHeading title="Projects" />
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-7">
                    {response.results.map((item) => {
                        if (item.object !== "page" || !("properties" in item)) return;
                        const project = item as PageObjectResponse;

                        const url =
                            project.properties["URL"]?.type === "url" &&
                            project.properties["URL"]?.url;
                        const force_redirects = [
                            "chromewebstore.google.com",
                            "notion.site",
                            "streamlit.app",
                        ];
                        const redirect =
                            url &&
                            force_redirects.some((domain) => {
                                return url.includes(domain);
                            });

                        // console.log(url, redirect);

                        return (
                            <div
                                className="flex min-w-0 flex-col gap-3 bg-card border rounded-xl pb-5 overflow-hidden hover:border-primary/60 transition-colors"
                                key={project.id}
                            >
                                {redirect ? (
                                    <Link href={url} target="_blank" className="group">
                                        <ProjectContent project={project} />
                                    </Link>
                                ) : (
                                    <OpenViewerLink
                                        viewer={url || ""}
                                        transitionName={project.id}
                                        className="group"
                                    >
                                        <ProjectCardTransition name={project.id}>
                                            <ProjectContent project={project} />
                                        </ProjectCardTransition>
                                    </OpenViewerLink>
                                )}

                                <div className="flex flex-wrap gap-3 mt-auto pt-2 px-5">
                                    {project.properties.Repo.type === "url" &&
                                        project.properties.Repo.url && (
                                            <Badge className="bg-transparent text-primary font-mono p-0">
                                                <Link
                                                    href={project.properties.Repo.url}
                                                    className="flex items-center hover:underline text-xs"
                                                    target="_blank"
                                                >
                                                    <GitHubLogoIcon className="mr-1" width={12} />
                                                    Repo
                                                </Link>
                                            </Badge>
                                        )}

                                    {project.properties["Landing Page"].type === "url" &&
                                        project.properties["Landing Page"].url && (
                                            <Badge className="bg-transparent text-primary font-mono p-0">
                                                <Link
                                                    href={project.properties["Landing Page"].url}
                                                    className="flex items-center hover:underline text-xs "
                                                    target="_blank"
                                                >
                                                    <GlobeIcon className="mr-1" width={12} />
                                                    Landing Page
                                                </Link>
                                            </Badge>
                                        )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </main>
        </>
    );
}

const ProjectContent = ({ project }: { project: PageObjectResponse }) => {
    const title =
        project.properties.Title?.type === "title"
            ? (project.properties.Title.title[0]?.plain_text ?? "Untitled")
            : "Untitled";

    return (
        <>
            {project.cover && (
                <div className="overflow-hidden bg-muted aspect-[1.9] flex items-center justify-center">
                    <Image
                        src={
                            project.cover?.type === "external"
                                ? project.cover.external.url
                                : project.cover.file.url
                        }
                        alt={`${title} project cover image`}
                        width={
                            project.properties["Cover Width"].type === "rich_text" &&
                            project.properties["Cover Width"].rich_text[0]?.plain_text
                                ? parseInt(
                                      project.properties["Cover Width"].rich_text[0]?.plain_text
                                  )
                                : 307
                        }
                        height={
                            project.properties["Cover Height"].type === "rich_text" &&
                            project.properties["Cover Height"].rich_text[0]?.plain_text
                                ? parseInt(
                                      project.properties["Cover Height"].rich_text[0]?.plain_text
                                  )
                                : 250
                        }
                        quality={40}
                        className="w-full h-full object-contain transition-transform duration-300 motion-safe:group-hover:scale-[1.035]"
                    />
                </div>
            )}
            <div className="flex flex-col gap-2 pt-4 px-5">
                <h2 className="font-mono font-semibold text-xl group-hover:text-primary wrap-break-word">
                    {title}
                </h2>
                <p className="text-[15px] leading-relaxed text-muted-foreground">
                    {project.properties.Abstract?.type === "rich_text" &&
                        project.properties.Abstract.rich_text[0]?.plain_text}
                </p>
            </div>
        </>
    );
};

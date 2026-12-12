export function DirectoryHeading({ title, count }: { title: "Projects" | "Blog"; count: number }) {
    return (
        <div className="flex items-end justify-between border-b pb-5 mb-6 font-mono">
            <div>
                <p aria-hidden="true" className="text-xs text-primary mb-2">
                    $ ls ~/{title.toLowerCase()}
                </p>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{title}</h1>
            </div>
            <span className="text-xs text-muted-foreground pb-1">
                {count}{" "}
                {title === "Blog"
                    ? count === 1
                        ? "post"
                        : "posts"
                    : count === 1
                      ? "project"
                      : "projects"}
            </span>
        </div>
    );
}

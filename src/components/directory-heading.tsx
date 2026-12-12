export function DirectoryHeading({ title }: { title: "Project" | "Blog" }) {
    return (
        <div className="border-b border-border/60 pb-5 mb-6 font-mono">
            <p aria-hidden="true" className="text-xs text-primary mb-2">
                $ ls ~/{title.toLowerCase()}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{title}</h1>
        </div>
    );
}

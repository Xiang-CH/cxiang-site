export function PageHeading({ title, count }: { title: string; count?: number }) {
    return (
        <div className="flex items-baseline justify-between border-b py-7 sm:py-10">
            <h1 className="text-[clamp(4rem,8vw,6.25rem)] leading-none font-display tracking-tight">
                {title}
                <i className="text-primary">.</i>
            </h1>
            {count !== undefined && (
                <span className="font-mono text-primary text-sm tabular-nums">
                    [ {String(count).padStart(2, "0")} ]
                </span>
            )}
        </div>
    );
}

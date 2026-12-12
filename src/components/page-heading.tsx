export function PageHeading({ title }: { title: string }) {
    return (
        <div className="mt-6 py-11 sm:py-16 px-6 sm:px-12 rounded-xl border bg-[#151733] bg-[linear-gradient(90deg,#12132e,transparent),url(/dusk.svg)] bg-cover bg-[center_57%]">
            <h1 className="text-2xl sm:text-4xl font-display text-white tracking-tight">
                {title}
                <span aria-hidden className="text-[#ffbe84]">
                    _
                </span>
            </h1>
        </div>
    );
}

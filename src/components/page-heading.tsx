import { Orbit } from "./orbit";
export function PageHeading({ title }: { title: string }) {
    return (
        <div className="flex items-center justify-between border-b py-8 sm:py-12">
            <h1 className="text-[clamp(4rem,9vw,7.5rem)] leading-none font-display tracking-tight">
                {title}
                <i className="text-primary">.</i>
            </h1>
            <div className="w-22 sm:w-37">
                <Orbit />
            </div>
        </div>
    );
}

import Image from "next/image";

export default function SponsorCard() {
    return (
        <div className="w-full pb-3 pt-5">
            <div className="mt-10 flex flex-wrap justify-center gap-3 rounded-lg border border-border px-6 py-4 text-sm text-muted-foreground items-center">
                <p className="text-center">If you liked this post, you can support me by:</p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                    <a
                        href="https://buymeacoffee.com/cxiang"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <Image
                            src="/support/buy-me-a-coffee.svg"
                            alt="Buy me a coffee"
                            width={142}
                            height={40}
                            className="rounded-lg"
                        />
                    </a>
                    or
                    <a
                        href="https://ifdian.net/a/cxiangsite"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg"
                    >
                        <Image
                            src="/support/aifadian.svg"
                            alt="爱发电"
                            width={115}
                            height={40}
                            className="rounded-lg"
                        />
                    </a>
                </div>
            </div>
        </div>
    );
}

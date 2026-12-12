"use client";

import { Fragment, useEffect, useRef } from "react";

const name = "Chen Xiang";
const duration = 350;
const stagger = 30;

export function TerminalName({ className }: { className: string }) {
    const heading = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        const element = heading.current;
        if (!element || !("animate" in Element.prototype)) return;

        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const letters = Array.from(element.querySelectorAll("[data-roll-letter]"));
        let animations: Animation[] = [];

        function play() {
            if (
                motion.matches ||
                animations.some((animation) => animation.playState === "running")
            ) {
                return;
            }

            // Roll the odd letters first, then the even letters before the first group settles.
            const evenStart = (duration + (Math.floor(letters.length / 2) - 1) * stagger) * 0.7;
            // Space copies one em apart so fractional rounding cannot expose the next glyph in the 0.95em window.
            animations = letters.map((letter, index) =>
                letter.animate([{ transform: "translateX(-2em)" }, { transform: "none" }], {
                    duration,
                    delay: Math.floor(index / 2) * stagger + (index % 2 === 0 ? evenStart : 0),
                    easing: "cubic-bezier(0.165, 0.84, 0.44, 1)",
                    fill: "backwards",
                })
            );
        }

        function stop() {
            animations.forEach((animation) => animation.cancel());
            animations = [];
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    play();
                    observer.disconnect();
                }
            },
            { rootMargin: "0px 0px -10% 0px" }
        );
        observer.observe(element);
        element.addEventListener("mouseenter", play);
        motion.addEventListener("change", stop);

        return () => {
            observer.disconnect();
            element.removeEventListener("mouseenter", play);
            motion.removeEventListener("change", stop);
            stop();
        };
    }, []);

    return (
        <h1
            ref={heading}
            aria-label={name}
            className={`inline-block text-left text-[3rem] tracking-tighter leading-none scale-y-115 uppercase ${className}`}
        >
            {name.split(" ").map((word, index) => (
                <Fragment key={word}>
                    {index > 0 && " "}
                    <span aria-hidden="true" className="inline-block">
                        {Array.from(word, (letter, position) => (
                            <span
                                key={position}
                                className="inline-block overflow-hidden align-bottom"
                            >
                                <span
                                    data-roll-letter={letter}
                                    className="relative inline-block w-[0.95em] before:absolute before:left-[1em] before:content-[attr(data-roll-letter)] after:absolute after:left-[2em] after:content-[attr(data-roll-letter)]"
                                >
                                    {letter}
                                </span>
                            </span>
                        ))}
                    </span>
                </Fragment>
            ))}
        </h1>
    );
}

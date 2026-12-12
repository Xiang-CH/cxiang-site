// Offset, rotated ellipses form a single continuous-looking ribbon.
export function Orbit() {
    return (
        <svg
            aria-hidden="true"
            viewBox="-220 -210 440 420"
            className="text-primary w-full motion-safe:transition-transform motion-safe:duration-700 hover:rotate-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
        >
            {Array.from({ length: 96 }, (_, i) => {
                const t = (i * Math.PI) / 48;
                const x = Math.round(101 * Math.cos(t)),
                    y = Math.round(87 * Math.sin(t));
                return (
                    <ellipse
                        key={i}
                        cx={x}
                        cy={y}
                        rx="97"
                        ry="38"
                        transform={`rotate(${i * 5.625 + 30} ${x} ${y})`}
                    />
                );
            })}
        </svg>
    );
}

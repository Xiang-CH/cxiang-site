export function Mark() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 32 32"
            className="size-7 sm:size-9 text-primary"
            fill="currentColor"
        >
            {Array.from({ length: 6 }, (_, i) => (
                <rect key={i} x="14" width="4" height="32" transform={`rotate(${i * 30} 16 16)`} />
            ))}
        </svg>
    );
}

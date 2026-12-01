export default function YardIllustration({ className = '' }: { className?: string }) {
    const colors = ['#f97316', '#38bdf8', '#facc15', '#34d399', '#f87171', '#a78bfa'];
    const rows = [
        { y: 150, count: 5 },
        { y: 190, count: 6 },
    ];

    return (
        <svg viewBox="0 0 600 340" className={className} role="img" aria-label="Container ship with a port crane">
            {/* port crane */}
            <g stroke="#cbd5e1" strokeWidth="6" fill="none" strokeLinecap="round">
                <line x1="470" y1="270" x2="470" y2="40" />
                <line x1="530" y1="270" x2="530" y2="40" />
                <line x1="470" y1="40" x2="530" y2="40" />
                <line x1="470" y1="40" x2="250" y2="40" />
                <line x1="470" y1="40" x2="470" y2="10" />
                <line x1="470" y1="10" x2="250" y2="40" />
            </g>
            <line x1="290" y1="40" x2="290" y2="110" stroke="#94a3b8" strokeWidth="3" />
            <rect x="272" y="110" width="36" height="22" rx="2" fill="#f97316" />

            {/* container stacks */}
            {rows.map((row, r) =>
                Array.from({ length: row.count }).map((_, i) => (
                    <rect
                        key={`${r}-${i}`}
                        x={90 + i * 56 + (r === 0 ? 28 : 0)}
                        y={row.y}
                        width="52"
                        height="36"
                        rx="3"
                        fill={colors[(i + r * 2) % colors.length]}
                        stroke="#0f172a"
                        strokeOpacity="0.25"
                    />
                ))
            )}

            {/* ship hull and bridge */}
            <polygon points="60,236 440,236 410,282 100,282" fill="#1e293b" />
            <rect x="60" y="230" width="380" height="8" fill="#334155" />
            <rect x="372" y="170" width="52" height="60" fill="#e2e8f0" />
            <rect x="380" y="180" width="36" height="10" fill="#38bdf8" />

            {/* water */}
            <path d="M0 285 Q40 270 80 285 T160 285 T240 285 T320 285 T400 285 T480 285 T560 285 T640 285 V340 H0 Z" fill="#0ea5e9" fillOpacity="0.55" />
            <path d="M0 310 Q40 297 80 310 T160 310 T240 310 T320 310 T400 310 T480 310 T560 310 T640 310 V340 H0 Z" fill="#0284c7" fillOpacity="0.7" />
        </svg>
    );
}

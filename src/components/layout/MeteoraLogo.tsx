interface MeteoraLogoProps {
    className?: string;
    showText?: boolean;
    size?: number;
    isHovered?: boolean;
}

export function MeteoraLogo({ className = '', showText = false, size = 75, isHovered = false }: MeteoraLogoProps) {
    return (
        <div className={`flex items-center gap-4 ${className} logo-wrapper`}>
            <svg
                className={`apple-icon ${isHovered ? 'hovered' : ''}`}
                viewBox="0 0 100 85"
                xmlns="http://www.w3.org/2000/svg"
                style={{ width: size, height: 'auto' }}
            >
                <path className={`path-main ${isHovered ? 'animate-path' : ''}`} d="M50 5 L95 80 L78 80 L50 35 L22 80 L5 80 Z" />
                <path className={`path-star ${isHovered ? 'animate-star' : ''}`} d="M50 48 L53 56 L61 56 L55 61 L57 69 L50 64 L43 69 L45 61 L39 56 L47 56 Z" />
            </svg>
            {showText && <h1 className="brand-name font-sans">Meteora</h1>}
        </div>
    );
}

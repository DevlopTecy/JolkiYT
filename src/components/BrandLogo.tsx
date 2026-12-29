interface BrandLogoProps {
  size?: number;
}

/**
 * Original JolkiYT geometric monogram mark (distinct from YouTube's play button).
 */
export function BrandLogo({ size = 30 }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="brand-logo"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="9" fill="#111114" />
      <rect
        x="0.75"
        y="0.75"
        width="30.5"
        height="30.5"
        rx="8.25"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="1.5"
      />
      <path
        d="M20.5 7.5H23.75V18.2C23.75 22.3 20.9 24.75 16.45 24.75C12.7 24.75 10.05 22.85 9.25 19.65L12.65 18.75C13.15 20.6 14.5 21.55 16.45 21.55C18.9 21.55 20.5 20.25 20.5 18.05V7.5Z"
        fill="#F4F2EE"
      />
      <path d="M8.5 8.25H16.25L13.1 11.75H8.5V8.25Z" fill="#C81D25" />
    </svg>
  );
}

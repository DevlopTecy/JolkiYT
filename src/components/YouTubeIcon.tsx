interface YouTubeIconProps {
  size?: number;
  className?: string;
}

/**
 * Official YouTube logo icon, unaltered. Use strictly on links pointing directly to YouTube.
 */
export function YouTubeIcon({ size = 20, className }: YouTubeIconProps) {
  const height = Math.round((size * 20) / 28);

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 28 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M27.42 3.12A3.51 3.51 0 0 0 24.95.64C22.77 0 14 0 14 0S5.23 0 3.05.64A3.51 3.51 0 0 0 .58 3.12C0 5.31 0 10 0 10s0 4.69.58 6.88a3.51 3.51 0 0 0 2.47 2.48C5.23 20 14 20 14 20s8.77 0 10.95-.64a3.51 3.51 0 0 0 2.47-2.48C28 14.69 28 10 28 10s0-4.69-.58-6.88Z"
        fill="#FF0000"
      />
      <path d="M11.2 14.29V5.71L18.48 10l-7.28 4.29Z" fill="#FFFFFF" />
    </svg>
  );
}

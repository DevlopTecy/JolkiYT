interface BrandLogoProps {
  size?: number;
}

export function BrandLogo({ size = 30 }: BrandLogoProps) {
  return (
    <img
      src="./logo.png"
      width={size}
      height={size}
      alt=""
      className="brand-logo"
      decoding="async"
      aria-hidden="true"
    />
  );
}

interface Props {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 38, className = "" }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/icon.svg"
      alt="Photo Card Logo"
      width={size}
      height={size}
      className={`shrink-0 rounded-xl shadow-sm ${className}`}
    />
  );
}

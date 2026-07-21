// path: src/components/BrandLogo.tsx
import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const SIZE = {
  sm: { icon: 22, text: "text-xl", gap: "gap-1.5" },
  md: { icon: 30, text: "text-2xl", gap: "gap-2" },
  lg: { icon: 38, text: "text-3xl", gap: "gap-2.5" },
} as const;

/**
 * Neon ticket tag (left) + red BiletRio wordmark — one lockup, two colors.
 */
export function BrandLogo({
  href = "/",
  className = "",
  size = "md",
}: BrandLogoProps) {
  const s = SIZE[size];

  return (
    <Link
      href={href}
      className={`group inline-flex items-center ${s.gap} ${className}`}
      aria-label="BiletRio ana sayfa"
    >
      <TicketMark
        size={s.icon}
        className="shrink-0 text-[var(--brand)] transition-transform duration-200 group-hover:-rotate-6"
      />
      <span
        className={`${s.text} font-[family-name:var(--font-display)] font-bold leading-none tracking-tight text-[var(--accent)]`}
      >
        BiletRio
      </span>
    </Link>
  );
}

/** Neon ticket/coupon tag — scalloped edge, stub perforation, %. */
export function TicketMark({
  size = 30,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <g transform="rotate(-36 20 20)">
        <path
          d="M9.5 14.2
             C9.5 12.6 10.6 11.5 12.2 11.5
             H14.6 C14.6 12.7 15.5 13.6 16.7 13.6 S18.8 12.7 18.8 11.5
             H21.6 C21.6 12.7 22.5 13.6 23.7 13.6 S25.8 12.7 25.8 11.5
             H28.8 C30.4 11.5 31.5 12.6 31.5 14.2
             V16.4 C30.3 16.4 29.4 17.3 29.4 18.5 S30.3 20.6 31.5 20.6
             V23.4 C30.3 23.4 29.4 24.3 29.4 25.5 S30.3 27.6 31.5 27.6
             V29.8 C31.5 31.4 30.4 32.5 28.8 32.5
             H25.8 C25.8 31.3 24.9 30.4 23.7 30.4 S21.6 31.3 21.6 32.5
             H18.8 C18.8 31.3 17.9 30.4 16.7 30.4 S14.6 31.3 14.6 32.5
             H12.2 C10.6 32.5 9.5 31.4 9.5 29.8
             V27.6 C10.7 27.6 11.6 26.7 11.6 25.5 S10.7 23.4 9.5 23.4
             V20.6 C10.7 20.6 11.6 19.7 11.6 18.5 S10.7 16.4 9.5 16.4
             V14.2Z"
          stroke="currentColor"
          strokeWidth="2.15"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d="M17.4 14 L17.4 17.2 M17.4 19.4 L17.4 22.6 M17.4 24.8 L17.4 30.2"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="0.2 4.8"
        />
        <text
          x="24.6"
          y="25.8"
          textAnchor="middle"
          fill="currentColor"
          fontSize="11.5"
          fontWeight="800"
          fontFamily="system-ui, -apple-system, sans-serif"
        >
          %
        </text>
      </g>
    </svg>
  );
}

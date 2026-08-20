import Link from "next/link";
import { ReactNode } from "react";

type ButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
};

export default function Button({
  href,
  children,
  variant = "primary",
  className = "",
}: ButtonProps) {
  const base =
    "group relative inline-block overflow-hidden px-10 py-4 text-sm font-medium tracking-wide transition-colors duration-300";
  const styles =
    variant === "primary"
      ? "bg-bg-dark text-text-on-dark hover:bg-button-hover"
      : "bg-bg text-text hover:bg-secondary-hover";

  return (
    <Link href={href} className={`${base} ${styles} ${className}`}>
      <span className="block h-5 overflow-hidden leading-5">
        <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-5">
          <span className="block h-5">{children}</span>
          <span className="block h-5">{children}</span>
        </span>
      </span>
    </Link>
  );
}

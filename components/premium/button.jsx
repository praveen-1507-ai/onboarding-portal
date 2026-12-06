import Link from "next/link";
import { ArrowRight } from "lucide-react";

const VARIANTS = {
  solid: "fx-solid",
  gradient: "fx-solid",
  danger: "fx-solid",
  outline: "fx-outline",
  glass: "fx-glass",
  ghost: "fx-ghost",
  elevated: "fx-elevated",
  glow: "fx-glow",
  neu: "fx-neu",
};

const SIZES = { sm: "fx-btn-sm", md: "", lg: "fx-btn-lg", icon: "fx-btn-icon" };

export function fxClass({ variant = "solid", size = "md", className = "" } = {}) {
  return ["fx-btn", VARIANTS[variant] ?? VARIANTS.solid, SIZES[size] ?? "", className]
    .filter(Boolean)
    .join(" ");
}

export default function FxButton({
  variant = "solid",
  tone = "blue",
  size = "md",
  href,
  native = false,
  icon,
  arrow = false,
  loading = false,
  className = "",
  children,
  ...props
}) {
  const resolvedTone = variant === "danger" ? "rose" : tone;
  const cls = fxClass({ variant, size, className });

  const content = (
    <>
      {loading ? <span className="fx-spinner" aria-hidden="true" /> : icon}
      {children ? <span>{children}</span> : null}
      {arrow && !loading ? (
        <ArrowRight className="fx-arrow h-4 w-4" aria-hidden="true" />
      ) : null}
    </>
  );

  if (href) {
    const plain = native || /^(https?:|mailto:|#)/.test(href);
    if (plain) {
      return (
        <a href={href} className={cls} data-tone={resolvedTone} {...props}>
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={cls} data-tone={resolvedTone} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      {...props}
      className={cls}
      data-tone={resolvedTone}
      disabled={loading || props.disabled}
    >
      {content}
    </button>
  );
}
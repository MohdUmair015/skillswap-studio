import type { Member } from "@/lib/skillswap/types";
import { cn } from "@/lib/utils";

export function ExchangeSymbol({ className }: { className?: string }) {
  return (
    <svg className={cn("size-9", className)} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        fill="currentColor"
        d="M20 1Q9 10 20 18Q31 10 20 1M20 5Q26 10 20 15Q14 10 20 5"
        fillRule="evenodd"
      />
      <path
        fill="currentColor"
        d="M18.6 28Q12 20 2 19V10Q15 14 18.6 28M21.4 28Q28 20 38 19V10Q25 14 21.4 28M2 22Q13 24 18.6 31V33Q12 28 2 26ZM38 22Q27 24 21.4 31V33Q28 28 38 26ZM2 29Q12 30 18.6 36V38Q10 34 2 33ZM38 29Q28 30 21.4 36V38Q30 34 38 33Z"
      />{" "}
    </svg>
  );
}

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <span className={cn("wordmark", className)}>
      <ExchangeSymbol />
      {!compact && "SkillSwap"}
    </span>
  );
}

export function CreditToken({ className }: { className?: string; animated?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-5", className)} aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#eab580" stroke="#844b32" />
      <circle cx="16" cy="16" r="11.5" fill="#754431" />
      <path
        d="M16 8v6m-3-3h6M9 15l7 4 7-4M9 19l7 4 7-4"
        stroke="#ffe3b5"
        strokeWidth="2"
        fill="none"
      />
    </svg>
  );
}

export function Avatar({
  member,
  size = "md",
  className,
}: {
  member: Member;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center rounded-full border border-foreground/10 font-display font-bold tracking-[-0.04em] text-forest",
        size === "sm" && "size-8 text-[10px]",
        size === "md" && "size-10 text-xs",
        size === "lg" && "size-14 text-base",
        member.color === "peach" && "bg-peach",
        member.color === "lavender" && "bg-lavender",
        member.color === "lime" && "bg-lime",
        className,
      )}
      aria-label={member.name}
    >
      {member.initials}
      <span
        className="absolute inset-[3px] rounded-full border border-white/35"
        aria-hidden="true"
      />
    </span>
  );
}

export function RatingStars({ value, className }: { value: number; className?: string }) {
  return (
    <span
      className={cn("inline-flex items-center gap-0.5 text-[11px] font-semibold", className)}
      aria-label={`${value.toFixed(1)} out of 5 stars`}
    >
      ★ {value.toFixed(1)}
    </span>
  );
}

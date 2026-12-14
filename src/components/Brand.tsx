import { motion } from "motion/react";
import type { Member } from "@/lib/skillswap/types";
import { cn } from "@/lib/utils";

export function ExchangeSymbol({ className }: { className?: string }) {
  return (
    <svg className={cn("size-9", className)} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M10.2 13.2a12 12 0 0 1 19.1-1.8l3.2 3.5" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
      <path d="m31.1 7.7 1.5 7.4-7.4.5" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M29.8 26.8a12 12 0 0 1-19.1 1.8l-3.2-3.5" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
      <path d="m8.9 32.3-1.5-7.4 7.4-.5" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-primary", className)}>
      <span className="grid size-10 place-items-center rounded-[13px] bg-primary text-primary-foreground shadow-sm">
        <ExchangeSymbol className="size-7" />
      </span>
      {!compact && <span className="font-display text-[1.35rem] font-bold tracking-[-0.055em]">SkillSwap<span className="text-lime">.</span></span>}
    </span>
  );
}

export function CreditToken({ className, animated = false }: { className?: string; animated?: boolean }) {
  const icon = (
    <svg className={cn("size-5", className)} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="currentColor" />
      <circle cx="16" cy="16" r="10.7" stroke="var(--token-detail, #173d30)" strokeOpacity=".42" strokeWidth="1.2" strokeDasharray="1.5 2" />
      <path d="M19.7 10.7c-1-1-2.5-1.5-4.3-1.5-2.6 0-4.3 1.3-4.3 3.2 0 4.7 9.3 2 9.3 6.6 0 2.1-1.9 3.5-4.8 3.5-2 0-3.8-.7-5-2" stroke="var(--token-detail, #173d30)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M16 7.5v17" stroke="var(--token-detail, #173d30)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
  return animated ? <motion.span initial={{ scale: 0.6, rotate: -25 }} animate={{ scale: 1, rotate: 0 }} className="inline-flex">{icon}</motion.span> : icon;
}

export function Avatar({ member, size = "md", className }: { member: Member; size?: "sm" | "md" | "lg"; className?: string }) {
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
      <span className="absolute inset-[3px] rounded-full border border-white/35" aria-hidden="true" />
    </span>
  );
}

export function RatingStars({ value, className }: { value: number; className?: string }) {
  return <span className={cn("inline-flex items-center gap-0.5 text-[11px] font-semibold", className)} aria-label={`${value.toFixed(1)} out of 5 stars`}>★ {value.toFixed(1)}</span>;
}

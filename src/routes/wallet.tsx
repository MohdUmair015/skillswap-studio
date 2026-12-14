import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  History,
  RotateCcw,
  Sparkles,
  WalletCards,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format } from "date-fns";
import { useReducedMotion } from "motion/react";
import { Reveal } from "@/components/Reveal";
import { useSkillSwap } from "@/lib/skillswap/store";
import { getBalance, getOffer, creditTotals, STARTING_CREDITS } from "@/lib/skillswap/rules";
import type { LedgerType } from "@/lib/skillswap/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/wallet")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Credit Wallet — SkillSwap" },
      {
        name: "description",
        content:
          "Track your SkillSwap time-credit balance, bookings, refunds, teaching earnings and full transaction ledger.",
      },
      { property: "og:title", content: "Your SkillSwap Credit Wallet" },
      {
        property: "og:description",
        content:
          "Every credit has a story. Follow bookings, refunds and teaching earnings in one transparent ledger.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WalletPage,
});

function WalletPage() {
  const reduced = useReducedMotion();
  const { state } = useSkillSwap();
  const [filter, setFilter] = useState<"All" | LedgerType>("All");
  const member = state.members.find((item) => item.id === state.currentMemberId);
  const entries = useMemo(
    () =>
      state.ledger
        .filter((entry) => entry.memberId === state.currentMemberId)
        .reverse()
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [state],
  );
  const filtered = filter === "All" ? entries : entries.filter((entry) => entry.type === filter);
  const balance = getBalance(state, state.currentMemberId);
  const totals = creditTotals(state);
  const spent = entries
    .filter((entry) => entry.type === "Booking")
    .reduce((sum, entry) => sum + Math.abs(entry.amount), 0);
  const earned = entries
    .filter((entry) => entry.type === "Earning")
    .reduce((sum, entry) => sum + entry.amount, 0);
  const refunds = entries
    .filter((entry) => entry.type === "Refund")
    .reduce((sum, entry) => sum + entry.amount, 0);
  const chartData = useMemo(() => {
    let running = STARTING_CREDITS;
    const chronological = [...entries].reverse();
    return [
      { label: "Start", balance: STARTING_CREDITS, detail: "Starting balance" },
      ...chronological.map((entry) => {
        running += entry.amount;
        return {
          label: format(new Date(entry.createdAt), "MMM d"),
          balance: running,
          detail: `${entry.type} · ${entry.amount > 0 ? "+" : ""}${entry.amount}`,
        };
      }),
    ];
  }, [entries]);

  function exportCsv() {
    const rows = [
      ["Type", "Date", "Time", "Credits", "Skill", "Booking ID"],
      ...entries.map((entry) => {
        const date = new Date(entry.createdAt);
        const offer = getOffer(state, entry.offerId);
        return [
          entry.type,
          format(date, "yyyy-MM-dd"),
          format(date, "HH:mm"),
          String(entry.amount),
          (offer?.title ?? "Removed offer").replace(/^([=+@-])/, "'$1"),
          entry.bookingId,
        ];
      }),
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `skillswap-${member?.name.toLowerCase().replace(/\s/g, "-")}-ledger.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
      <div className="statistics">
        {" "}
        {[
          {
            label: "Available",
            value: balance,
            note: "Ready to book",
            icon: WalletCards,
            accent: "bg-lime/35",
          },
          {
            label: "Spent",
            value: spent,
            note: "On bookings",
            icon: ArrowUpRight,
            accent: "bg-peach/30",
          },
          {
            label: "Earned",
            value: earned,
            note: "Through teaching",
            icon: ArrowDownLeft,
            accent: "bg-lavender/30",
          },
          {
            label: "Refunded",
            value: refunds,
            note: "Returned to you",
            icon: RotateCcw,
            accent: "bg-sage/35",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground">{item.label}</p>
                <span className={cn("grid size-8 place-items-center rounded-lg", item.accent)}>
                  <Icon className="size-4" />
                </span>
              </div>
              <p className="mt-4 font-display text-3xl font-semibold tracking-[-0.05em]">
                {item.value}
                <span className="ml-1 text-xs font-medium text-muted-foreground">cr</span>
              </p>
              <p className="mt-1 text-[10px] text-muted-foreground">{item.note}</p>
            </div>
          );
        })}
      </div>

      <details className="mt-8 border-y py-4 text-sm">
        <summary className="cursor-pointer font-semibold">How credits balance</summary>
        <p className="mt-3">
          Your balance is {STARTING_CREDITS} starting credits − {spent} booked + {refunds} refunded
          + {earned} earned = {balance} credits.
        </p>
        <p className="mt-2">
          Across all members, {totals.wallets} in wallets + {totals.reserved} in booked sessions +{" "}
          {totals.forfeited} in the late cancellation reserve = {totals.total} of {totals.issued}{" "}
          issued credits.
        </p>
      </details>
      <Reveal className="mt-8">
        <div className="rounded-[26px] border border-border bg-card p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-xl font-semibold tracking-[-0.035em]">
                Credit activity
              </h2>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Running balance calculated from your actual transactions
              </p>
            </div>
            <span className="w-fit rounded-lg bg-secondary px-3 py-2 text-[10px] font-semibold text-muted-foreground">
              Starts at 10 credits
            </span>
          </div>
          <div
            className="mt-7 h-[270px] w-full"
            role="img"
            aria-label={`Running credit balance chart. Current balance ${balance} credits.`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="walletArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                  dy={8}
                />
                <YAxis
                  domain={[0, "auto"]}
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    color: "var(--foreground)",
                    fontSize: 12,
                  }}
                  formatter={(value) => [`${value} credits`, "Balance"]}
                  labelFormatter={(label, payload) => {
                    const detail = payload[0]?.payload as { detail?: string } | undefined;
                    return `${label}${detail?.detail ? ` · ${detail.detail}` : ""}`;
                  }}
                />
                <Area
                  isAnimationActive={!reduced}
                  type="stepAfter"
                  dataKey="balance"
                  stroke="var(--chart-1)"
                  strokeWidth={3}
                  fill="url(#walletArea)"
                  activeDot={{ r: 5, fill: "var(--lime)", stroke: "var(--forest)" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Reveal>

      <Reveal className="mt-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-[-0.04em]">
              Transaction history
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {entries.length} ledger {entries.length === 1 ? "entry" : "entries"} · signed credit
              amounts
            </p>
          </div>
          <button
            onClick={exportCsv}
            disabled={!entries.length}
            className="inline-flex min-h-11 w-fit items-center gap-2 rounded-xl border border-border bg-card px-4 text-xs font-bold hover:bg-secondary disabled:opacity-45"
          >
            <Download className="size-4" />
            Export CSV
          </button>
        </div>
        <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
          {(["All", "Booking", "Refund", "Earning"] as const).map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={cn(
                "min-h-10 shrink-0 rounded-xl px-4 text-xs font-semibold transition-colors",
                filter === item
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card hover:bg-secondary",
              )}
            >
              {item === "All" ? "All activity" : `${item}s`}
            </button>
          ))}
        </div>
        {filtered.length ? (
          <div className="mt-4 overflow-hidden rounded-[22px] border border-border bg-card">
            <div className="hidden grid-cols-[1.1fr_1.4fr_.7fr_.8fr] gap-4 border-b border-border bg-secondary/60 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground md:grid">
              <span>Transaction</span>
              <span>Skill / booking</span>
              <span>Date & time</span>
              <span className="text-right">Credits</span>
            </div>
            {filtered.map((entry) => {
              const offer = getOffer(state, entry.offerId);
              return (
                <div
                  key={entry.id}
                  className="grid gap-3 border-b border-border p-5 last:border-0 md:grid-cols-[1.1fr_1.4fr_.7fr_.8fr] md:items-center md:gap-4"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "grid size-10 place-items-center rounded-xl",
                        entry.type === "Booking"
                          ? "bg-peach/25"
                          : entry.type === "Refund"
                            ? "bg-lavender/25"
                            : "bg-lime/25",
                      )}
                    >
                      {entry.type === "Booking" ? (
                        <ArrowUpRight className="size-4" />
                      ) : entry.type === "Refund" ? (
                        <RotateCcw className="size-4" />
                      ) : (
                        <ArrowDownLeft className="size-4" />
                      )}
                    </span>
                    <div>
                      <p className="text-xs font-bold">{entry.type}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground md:hidden">
                        {format(new Date(entry.createdAt), "MMM d, yyyy · h:mm a")}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold">{offer?.title ?? "Removed offer"}</p>
                    <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                      {entry.bookingId}
                    </p>
                  </div>
                  <p className="hidden text-[10px] leading-4 text-muted-foreground md:block">
                    {format(new Date(entry.createdAt), "MMM d, yyyy")}
                    <br />
                    {format(new Date(entry.createdAt), "h:mm a")}
                  </p>
                  <p
                    className={cn(
                      "font-display text-lg font-bold md:text-right",
                      entry.amount > 0 ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {entry.amount > 0 ? "+" : entry.amount === 0 ? "" : "−"}
                    {Math.abs(entry.amount)} <span className="text-[10px] font-medium">cr</span>
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-5 rounded-[26px] border border-dashed border-border bg-card px-6 py-14 text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-lime/25">
              <History className="size-6" />
            </span>
            <h3 className="mt-5 font-display text-xl font-semibold">
              {entries.length
                ? `No ${filter.toLowerCase()} transactions yet`
                : "Your first credit story starts here"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-muted-foreground">
              {entries.length
                ? "Choose another activity filter to see the rest of your ledger."
                : "Book a skill to spend credits, or offer your own session and earn by teaching. Every movement will appear here."}
            </p>
            <Sparkles className="mx-auto mt-5 size-5 text-lime" />
          </div>
        )}
      </Reveal>
    </div>
  );
}

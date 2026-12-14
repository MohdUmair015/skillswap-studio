import { getBalance } from "@/lib/skillswap/rules";
import { toast } from "sonner";
import HeroScene from "./HeroScene";
import { ArrowLeft, ArrowRight, ArrowDown, ArrowUpRight, Plus } from "lucide-react";
import { useEffect, useRef } from "react";
import { MotionConfig } from "motion/react";
import { OfferForm } from "./OfferForm";
import { Link, useLocation } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  BookOpen,
  Compass,
  Moon,
  RotateCcw,
  Sun,
  WalletCards,
  Presentation,
  ChevronDown,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Avatar, CreditToken, Logo } from "./Brand";
import { useSkillSwap } from "@/lib/skillswap/store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NAV = [
  { to: "/", label: "Marketplace", icon: Compass },
  { to: "/wallet", label: "Wallet", icon: WalletCards },
  { to: "/sessions", label: "My Sessions", icon: BookOpen },
  { to: "/mentor", label: "Mentor Desk", icon: Presentation },
] as const;

function MemberSwitcher() {
  const { state } = useSkillSwap();
  const { setMember, resetDemo } = useSkillSwap();
  const current =
    state.members.find((member) => member.id === state.currentMemberId) ?? state.members[0];
  if (!current) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="group flex min-h-11 items-center gap-2 rounded-xl px-1.5 py-1 outline-none transition-colors hover:bg-white/25 focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`Switch demo member. Current member ${current.name}`}
      >
        <Avatar member={current} size="sm" />
        <span className="hidden max-w-24 truncate text-left text-xs font-semibold lg:block">
          {current.name}
        </span>
        <ChevronDown className="size-3.5 transition-transform group-data-[state=open]:rotate-180" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-72 max-h-[75dvh] overflow-y-auto rounded-2xl border-border bg-popover p-2 shadow-xl"
      >
        <DropdownMenuLabel className="px-2 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Switch demo member
        </DropdownMenuLabel>
        {state.members.map((member) => (
          <DropdownMenuItem
            key={member.id}
            onSelect={() => {
              toast.dismiss();
              setMember(member.id);
            }}
            className="cursor-pointer rounded-xl px-2 py-2.5"
          >
            <Avatar member={member} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold">{member.name}</span>
              <span className="block truncate text-[11px] text-muted-foreground">
                {member.role}
              </span>
            </span>
            <span className="text-xs font-semibold">{getBalance(state, member.id)} cr</span>
            {member.id === current.id && (
              <span className="size-2 rounded-full bg-lime" aria-label="Current member" />
            )}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="cursor-pointer rounded-xl text-xs text-muted-foreground"
          onSelect={() => {
            if (
              window.confirm(
                "Reset every booking, credit transaction, offer and favourite to a fresh demo?",
              )
            ) {
              resetDemo();
              toast.success("Fresh demo restored. Noah has 10 credits.");
            }
          }}
        >
          <RotateCcw /> Reset demo data
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const chapters = ["Discovery", "Exchange", "Journey", "Atelier"];
function go() {
  const target = document.getElementById("discover") ?? document.getElementById("main-content");
  target?.scrollIntoView({
    block: "start",
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
  target?.focus({ preventScroll: true });
}
function Chapter({ index }: { index: number }) {
  const { state, balance } = useSkillSwap();
  const [form, setForm] = useState(false);
  const prev = NAV[(index + 3) % 4]!,
    next = NAV[(index + 1) % 4]!;
  const active = state.bookings.filter(
    (b) => b.learnerId === state.currentMemberId && b.status === "Booked",
  ).length;
  return (
    <>
      <div className="chapter" key={index}>
        <div className="eyebrow">
          <svg viewBox="0 0 32 32" width="24" height="24" fill="currentColor" aria-hidden="true">
            <path d="m16 0 2 12 9-7-7 9 12 2-12 2 7 9-9-7-2 12-2-12-9 7 7-9L0 16l12-2-7-9 9 7Z" />
          </svg>{" "}
          The Living Atlas <span />
        </div>
        {index === 0 ? (
          <>
            <h1>
              <span>Everyone knows</span>
              <span>something.</span>
              <em>Share yours.</em>
            </h1>
            <p>Exchange skills, time and perspectives.</p>
            <div className="actions">
              <button onClick={go}>
                Explore Skills <ArrowDown />
              </button>
              <Link to="/mentor">
                Start Teaching <ArrowUpRight />
              </Link>
            </div>
          </>
        ) : (
          <>
            <h1>
              {index === 1 ? "Credit" : index === 2 ? "My" : "Mentor"}{" "}
              <em>{index === 1 ? "Wallet" : index === 2 ? "Sessions" : "Desk"}</em>
            </h1>
            {index === 1 ? (
              <p className="sum">
                <motion.strong key={balance} initial={{ y: 14 }} animate={{ y: 0 }}>
                  {balance}
                </motion.strong>{" "}
                available {balance === 1 ? "credit" : "credits"}
              </p>
            ) : (
              <p>
                {index === 2
                  ? active
                    ? active + " active " + (active === 1 ? "booking" : "bookings")
                    : "No active bookings"
                  : "Share a skill and earn time credits."}
              </p>
            )}
            <div className="actions">
              {index === 3 ? (
                <>
                  <button onClick={() => setForm(true)}>
                    Create a skill offer <Plus />
                  </button>
                  <button
                    className="jump"
                    onClick={() => {
                      const section = document.getElementById("incoming");
                      section?.scrollIntoView();
                      section?.focus({ preventScroll: true });
                    }}
                  >
                    Bookings <ArrowDown />
                  </button>
                </>
              ) : (
                <button onClick={go}>
                  {index === 1 ? "View activity" : "View schedule"} <ArrowDown />
                </button>
              )}
            </div>
          </>
        )}
      </div>
      <div className="stage-foot">
        {index === 0 ? (
          <p>
            Designed &amp; Developed by <b>Mohd Umair</b>
            <br />
            Roll No. 2601010039
          </p>
        ) : (
          <span />
        )}
        <nav aria-label="Atlas chapters" className="chapters">
          <span>
            0{index + 1} <i /> {chapters[index]}
          </span>
          <Link aria-label={"Previous chapter, " + prev.label} to={prev.to}>
            <ArrowLeft />
          </Link>
          <Link aria-label={"Next chapter, " + next.label} to={next.to}>
            <ArrowRight />
          </Link>
        </nav>
      </div>
      {index === 3 && <OfferForm open={form} onClose={() => setForm(false)} />}
    </>
  );
}
function Transfer() {
  const { state } = useSkillSwap();
  const prior = useRef(state.ledger);
  const [tx, setTx] = useState<(typeof state.ledger)[number]>();
  useEffect(() => {
    const last = state.ledger.at(-1);
    if (
      last &&
      state.ledger.length === prior.current.length + 1 &&
      last.memberId === state.currentMemberId
    )
      setTx(last);
    prior.current = state.ledger;
  }, [state]);
  useEffect(() => {
    const id = setTimeout(() => setTx(undefined), 2000);
    return () => clearTimeout(id);
  }, [tx]);
  return tx && tx.memberId === state.currentMemberId && tx.amount !== 0 ? (
    <div
      key={tx.id}
      className={"flight " + (tx.amount > 0 ? "incoming" : "outgoing")}
      aria-hidden="true"
    >
      {Array.from({ length: Math.abs(tx.amount) }, (_, i) => (
        <i key={i} style={{ animationDelay: i * 0.12 + "s" }}>
          <CreditToken className="size-9" />
        </i>
      ))}
    </div>
  ) : null;
}
export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { state, balance, setTheme } = useSkillSwap();
  const index = Math.max(
    0,
    NAV.findIndex((n) => n.to === pathname),
  );
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    function update() {
      setScrolled(scrollY > 35);
    }
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <button
          onClick={go}
          className="fixed left-4 top-3 z-[100] -translate-y-20 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-bold focus:translate-y-0"
        >
          Skip to content
        </button>
        <header className={"mast " + (scrolled ? "solid" : "")}>
          <Link to="/" aria-label="SkillSwap marketplace" onClick={() => window.scrollTo(0, 0)}>
            <Logo />
          </Link>
          <nav aria-label="Main navigation">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => {
                  if (pathname === item.to) window.scrollTo(0, 0);
                }}
                className={pathname === item.to ? "chosen" : ""}
              >
                {item.label}
                {pathname === item.to && <motion.i layoutId="compass" />}
              </Link>
            ))}
          </nav>
          <div className="tools">
            <Link className="wallet" to="/wallet" aria-label={balance + " credits. Open wallet"}>
              <CreditToken />
              <motion.span key={balance} initial={{ y: -5 }} animate={{ y: 0 }}>
                {balance}
              </motion.span>{" "}
              <span>{balance === 1 ? "credit" : "credits"}</span>
            </Link>
            <button
              onClick={() => setTheme(state.theme === "light" ? "dark" : "light")}
              aria-label={"Use " + (state.theme === "light" ? "dark" : "light") + " theme"}
            >
              {state.theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <MemberSwitcher />
          </div>
        </header>
        <Transfer />
        <section
          className={"stage " + (index === 0 ? "landing" : "destination")}
          aria-label={chapters[index]}
        >
          <HeroScene route={pathname} onExplore={go} />
          <Chapter index={index} key={state.currentMemberId + index} />
        </section>
        <main id="main-content" tabIndex={-1} key={state.currentMemberId}>
          {children}
        </main>
        <footer>
          <Logo />
          <div>
            {NAV.map((n) => (
              <Link key={n.to} to={n.to}>
                {n.label}
              </Link>
            ))}
          </div>
          <p>
            Designed &amp; Developed by Mohd Umair
            <br />
            Roll No. 2601010039
          </p>
        </footer>
      </div>
    </MotionConfig>
  );
}

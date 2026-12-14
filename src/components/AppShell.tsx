import { Link, useLocation } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { BookOpen, Compass, Moon, RotateCcw, Sun, WalletCards, Presentation, ChevronDown, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Avatar, CreditToken, Logo } from "./Brand";
import { useSkillSwap } from "@/lib/skillswap/store";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Explore", icon: Compass },
  { to: "/wallet", label: "Wallet", icon: WalletCards },
  { to: "/sessions", label: "My Sessions", icon: BookOpen },
  { to: "/mentor", label: "Mentor Desk", icon: Presentation },
] as const;

function MemberSwitcher() {
  const { state } = useSkillSwap();
  const { setMember, resetDemo } = useSkillSwap();
  const current = state.members.find((member) => member.id === state.currentMemberId) ?? state.members[0];
  if (!current) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="group flex min-h-11 items-center gap-2 rounded-xl px-1.5 py-1 outline-none transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Switch demo member. Current member ${current.name}`}>
        <Avatar member={current} size="sm" />
        <span className="hidden max-w-24 truncate text-left text-xs font-semibold lg:block">{current.name}</span>
        <ChevronDown className="size-3.5 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 rounded-2xl border-border bg-popover p-2 shadow-xl">
        <DropdownMenuLabel className="px-2 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Switch demo member</DropdownMenuLabel>
        {state.members.map((member) => (
          <DropdownMenuItem key={member.id} onSelect={() => setMember(member.id)} className="cursor-pointer rounded-xl px-2 py-2.5">
            <Avatar member={member} size="sm" />
            <span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold">{member.name}</span><span className="block truncate text-[11px] text-muted-foreground">{member.role}</span></span>
            {member.id === current.id && <span className="size-2 rounded-full bg-lime" aria-label="Current member" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="cursor-pointer rounded-xl text-xs text-muted-foreground" onSelect={() => { if (window.confirm("Reset every booking, credit transaction, offer and favourite to a fresh demo?")) resetDemo(); }}>
          <RotateCcw /> Reset demo data
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { state, balance, setTheme } = useSkillSwap();
  const [showMobileInfo, setShowMobileInfo] = useState(false);
  const current = state.members.find((member) => member.id === state.currentMemberId);
  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <a href="#main-content" className="fixed left-4 top-3 z-[100] -translate-y-20 rounded-lg bg-lime px-4 py-2 text-sm font-bold text-forest focus:translate-y-0">Skip to content</a>
      <motion.header initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center gap-4 px-4 sm:px-6 lg:px-10">
          <Link to="/" aria-label="SkillSwap marketplace" className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Logo /><span className="sr-only">SkillSwap home</span></Link>
          <nav className="mx-auto hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {NAV.map((item) => {
              const active = pathname === item.to;
              return <Link key={item.to} to={item.to} className={cn("relative rounded-lg px-3 py-2.5 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:px-4", active ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>
                {active && <motion.span layoutId="active-nav" className="absolute inset-0 -z-10 rounded-lg bg-secondary" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                {item.label}
              </Link>;
            })}
          </nav>
          <div className="ml-auto flex items-center gap-1.5 md:ml-0">
            <Link to="/wallet" className="flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-bold shadow-sm transition-all hover:border-lime hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`${balance} credits. Open wallet`}>
              <CreditToken className="size-5 text-lime" />
              <AnimatePresence mode="popLayout" initial={false}><motion.span key={`${current?.id}-${balance}`} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }}>{balance}</motion.span></AnimatePresence>
            </Link>
            <button type="button" onClick={() => setTheme(state.theme === "light" ? "dark" : "light")} className="grid size-11 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Use ${state.theme === "light" ? "dark" : "light"} theme`}>
              {state.theme === "light" ? <Moon className="size-[18px]" /> : <Sun className="size-[18px]" />}
            </button>
            <MemberSwitcher />
          </div>
        </div>
      </motion.header>

      <main id="main-content" className="pb-24 md:pb-0">{children}</main>

      <footer className="border-t border-dark-forest/20 bg-dark-forest text-cream">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.3fr_1fr_1fr] lg:px-10 lg:py-16">
          <div><Logo className="text-cream" /><p className="mt-5 max-w-sm text-sm leading-7 text-cream/65">A circular campus economy where curiosity has value, everyone can teach, and knowledge never sits still.</p><p className="mt-5 font-display text-lg font-semibold tracking-tight text-lime">Your knowledge is your currency.</p></div>
          <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-cream/45">Keep exchanging</p><div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3 md:grid-cols-1">{NAV.map((item) => <Link key={item.to} to={item.to} className="w-fit text-sm text-cream/75 transition-colors hover:text-lime">{item.label}</Link>)}</div></div>
          <div className="md:text-right"><p className="text-xs font-bold uppercase tracking-[0.16em] text-cream/45">University project</p><p className="mt-5 text-sm font-semibold text-cream">Designed &amp; Developed by Mohd Umair</p><p className="mt-1.5 text-sm text-cream/65">Roll No. 2601010039</p><button className="mt-5 text-xs text-cream/50 underline decoration-cream/20 underline-offset-4 hover:text-lime md:hidden" onClick={() => setShowMobileInfo(true)}>About this demo</button></div>
        </div>
        <div className="border-t border-cream/10 px-5 py-5 text-center text-[11px] text-cream/45">SkillSwap · Learn generously. Teach fearlessly. Grow together.</div>
      </footer>

      <nav className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-4 rounded-2xl border border-border bg-card/95 p-1.5 shadow-2xl backdrop-blur-xl md:hidden" aria-label="Mobile navigation">
        {NAV.map((item) => { const Icon = item.icon; const active = pathname === item.to; return <Link key={item.to} to={item.to} className={cn("relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold", active ? "text-forest dark:text-lime" : "text-muted-foreground")}>{active && <motion.span layoutId="mobile-active" className="absolute inset-0 -z-10 rounded-xl bg-lime/55 dark:bg-lime/10" />}<Icon className="size-5" />{item.label === "Mentor Desk" ? "Mentor" : item.label}</Link>; })}
      </nav>
      <AnimatePresence>{showMobileInfo && <button className="fixed inset-0 z-50 grid place-items-center bg-dark-forest/60 p-6" onClick={() => setShowMobileInfo(false)} aria-label="Close about dialog"><span className="relative rounded-2xl bg-card p-6 text-sm text-card-foreground" onClick={(event) => event.stopPropagation()}><X className="absolute right-4 top-4 size-4" />A local, persistent demonstration. Switch members from the avatar in the top bar.</span></button>}</AnimatePresence>
    </div>
  );
}

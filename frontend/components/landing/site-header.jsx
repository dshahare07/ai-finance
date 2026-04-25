"use client";

import Link from "next/link";
import { Moon, SunMedium, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/providers";

export function SiteHeader() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[color:var(--background)]/70 backdrop-blur-xl">
      <div className="page-shell flex items-center justify-between py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary)] text-[var(--primary-foreground)]">
            <Wallet size={22} />
          </div>
          <div>
            <div className="text-sm font-semibold">AI Personal Finance</div>
            <div className="text-xs text-muted">Track Smarter. Spend Better. Save More with AI.</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-muted md:flex">
          <Link href="/about">About</Link>
          <Link href="/features">Features</Link>
          <Link href="/how-it-works">How It Works</Link>
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            className="surface flex h-11 w-11 items-center justify-center rounded-2xl"
          >
            {theme === "dark" ? <SunMedium size={18} /> : <Moon size={18} />}
          </button>
          <Link href="/login">
            <Button variant="outline">Login</Button>
          </Link>
          <Link href="/register">
            <Button>Get Started</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

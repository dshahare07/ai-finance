"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, Moon, SunMedium, UserCircle2, Wallet, X } from "lucide-react";
import { sidebarLinks, cn } from "@/lib/utils";
import { useAuth, useTheme } from "@/components/providers";
import { Button } from "@/components/ui/button";

export function DashboardLayoutClient({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, token, loading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (!loading && !token) {
      router.replace("/login");
    }
  }, [loading, token, router]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  if (loading || !token) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted">Loading your finance workspace...</div>
      </div>
    );
  }

  return (
    <div className="page-shell grid min-h-screen gap-5 py-3 sm:py-5 lg:grid-cols-[280px_1fr]">
      <aside className="glass sticky top-5 hidden h-[calc(100vh-2.5rem)] rounded-[32px] p-5 lg:flex lg:flex-col">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary)] text-[var(--primary-foreground)]">
            <Wallet size={22} />
          </div>
          <div>
            <div className="font-semibold">Finance AI</div>
            <div className="text-sm text-muted">Premium dashboard</div>
          </div>
        </div>

        <div className="space-y-2">
          {sidebarLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex rounded-2xl px-4 py-3 text-sm transition",
                pathname === item.href ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "text-muted hover:bg-white/5 hover:text-[var(--foreground)]",
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="mt-auto rounded-3xl bg-white/5 p-4">
          <p className="font-medium">{user?.name}</p>
          <p className="mt-1 text-sm text-muted">{user?.email}</p>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="glass mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[28px] p-3 sm:mb-5 sm:gap-4 sm:rounded-[32px] sm:p-4">
          <div>
            <p className="text-sm text-muted">Welcome back</p>
            <h1 className="text-xl font-bold sm:text-2xl">{user?.name || "User"}</h1>
          </div>
          <div className="flex w-full items-center justify-end gap-2 sm:w-auto sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="surface flex h-11 w-11 items-center justify-center rounded-2xl lg:hidden"
            >
              <Menu size={18} />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="surface flex h-11 w-11 items-center justify-center rounded-2xl"
            >
              {theme === "dark" ? <SunMedium size={18} /> : <Moon size={18} />}
            </button>
            <Link href="/dashboard/profile-settings" className="surface flex h-11 w-11 items-center justify-center rounded-2xl">
              <UserCircle2 size={18} />
            </Link>
            <Button variant="outline" onClick={logout} className="hidden sm:inline-flex">
              <LogOut className="mr-2" size={16} />
              Logout
            </Button>
          </div>
        </header>

        <div className="glass mb-4 flex gap-2 overflow-x-auto rounded-[24px] p-2 lg:hidden">
          {sidebarLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "whitespace-nowrap rounded-2xl px-4 py-2 text-sm transition",
                pathname === item.href
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                  : "text-muted hover:bg-white/5 hover:text-[var(--foreground)]",
              )}
            >
              {item.label}
            </Link>
          ))}
          <Button variant="outline" onClick={logout} className="shrink-0 sm:hidden">
            Logout
          </Button>
        </div>

        {mobileNavOpen ? (
          <div className="fixed inset-0 z-50 bg-slate-950/45 lg:hidden">
            <div className="glass ml-auto flex h-full w-[88vw] max-w-[360px] flex-col rounded-none p-5 shadow-2xl">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{user?.name || "User"}</p>
                  <p className="text-sm text-muted">{user?.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="surface flex h-11 w-11 items-center justify-center rounded-2xl"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-2 overflow-y-auto">
                {sidebarLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex rounded-2xl px-4 py-3 text-sm transition",
                      pathname === item.href
                        ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                        : "text-muted hover:bg-white/5 hover:text-[var(--foreground)]",
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <Button variant="outline" onClick={logout} className="mt-6">
                <LogOut className="mr-2" size={16} />
                Logout
              </Button>
            </div>
          </div>
        ) : null}

        {children}
      </div>
    </div>
  );
}

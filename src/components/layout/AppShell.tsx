import { Dumbbell, Settings } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import LogoutButton from "./LogoutButton";
import { BottomNav, SidebarNav } from "./Navigation";
import ThemeToggle from "./ThemeToggle";

interface AppShellProps {
  gymName: string;
  userName: string;
  role: string;
  children: ReactNode;
}

function Brand({ gymName }: { gymName: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Dumbbell className="size-5" />
      </div>
      <div className="leading-tight">
        <p className="font-bold tracking-tight">{gymName}</p>
        <p className="text-xs text-muted-foreground">Gym Management</p>
      </div>
    </div>
  );
}

export default function AppShell({
  gymName,
  userName,
  role,
  children,
}: AppShellProps) {
  const initial = (userName || "?").trim().charAt(0).toUpperCase();

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r bg-card p-4 md:flex print:hidden">
        <div className="px-1 py-2">
          <Brand gymName={gymName} />
        </div>

        <div className="mt-6 flex-1">
          <SidebarNav role={role} />
        </div>

        <div className="flex items-center gap-3 rounded-xl bg-muted p-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
            {initial}
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold">{userName || "User"}</p>
            <p className="text-xs capitalize text-muted-foreground">{role}</p>
          </div>
          <ThemeToggle />
          <LogoutButton />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-card/90 px-4 backdrop-blur md:hidden print:hidden">
        <Brand gymName={gymName} />
        <div className="flex items-center">
          {role === "owner" && (
            <Link href="/settings" aria-label="Settings" className="flex size-10 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted">
              <Settings className="size-5" />
            </Link>
          )}
          <ThemeToggle />
          <LogoutButton />
        </div>
      </header>

      <main className="md:pl-64 print:pl-0">
        <div className="mx-auto max-w-6xl px-4 py-6 pb-28 md:px-8 md:py-8 md:pb-10">
          {children}
        </div>
      </main>

      <BottomNav role={role} />
    </div>
  );
}

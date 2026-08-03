"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Menu, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLinkItem,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { apiFetch } from "@/lib/api";
import { dashboardPathForRole, type CurrentUser } from "@/lib/types";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/activities", label: "Activities" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function Navbar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<CurrentUser | null | undefined>(undefined);

  useEffect(() => {
    apiFetch("/auth/me")
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  async function handleLogout() {
    await apiFetch("/auth/logout", { method: "POST" });
    setUser(null);
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 font-heading text-xl font-semibold tracking-tight"
        >
          <Image
            src="/logo.png"
            alt="Tikeet"
            width={36}
            height={36}
            className="size-9 rounded-full"
          />
          Tikeet
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="secondary"
                    className="size-9 rounded-full bg-accent p-0 text-sm font-semibold text-accent-foreground hover:bg-accent/80"
                  />
                }
              >
                {initials(user.name)}
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {user.role === "customer" ? (
                  <>
                    <DropdownMenuLinkItem render={<Link href="/account" />}>
                      Profile
                    </DropdownMenuLinkItem>
                    <DropdownMenuLinkItem
                      render={<Link href="/account#tickets" />}
                    >
                      My Tickets
                    </DropdownMenuLinkItem>
                  </>
                ) : (
                  <DropdownMenuLinkItem
                    render={<Link href={dashboardPathForRole(user.role)} />}
                  >
                    Dashboard
                  </DropdownMenuLinkItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : user === null ? (
            <>
              <Button
                variant="secondary"
                className="h-9 rounded-full bg-accent px-4 text-accent-foreground hover:bg-accent/80"
                nativeButton={false}
                render={<Link href="/organizer" />}
              >
                Become an Organizer
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="outline"
                      size="icon"
                      className="rounded-full"
                      aria-label="Account"
                    />
                  }
                >
                  <User className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLinkItem render={<Link href="/login" />}>
                    Log in
                  </DropdownMenuLinkItem>
                  <DropdownMenuLinkItem render={<Link href="/register" />}>
                    Sign up
                  </DropdownMenuLinkItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="h-9 w-40" />
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle menu"
          className="text-foreground md:hidden"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border/60 px-4 pb-4 md:hidden">
          <nav className="flex flex-col gap-1 pt-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex flex-col gap-2">
            {user ? (
              <>
                {user.role === "customer" ? (
                  <>
                    <Button
                      variant="secondary"
                      className="rounded-full bg-accent text-accent-foreground hover:bg-accent/80"
                      nativeButton={false}
                      render={<Link href="/account" onClick={() => setOpen(false)} />}
                    >
                      Profile
                    </Button>
                    <Button
                      variant="outline"
                      className="rounded-full"
                      nativeButton={false}
                      render={
                        <Link href="/account#tickets" onClick={() => setOpen(false)} />
                      }
                    >
                      My Tickets
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="secondary"
                    className="rounded-full bg-accent text-accent-foreground hover:bg-accent/80"
                    nativeButton={false}
                    render={
                      <Link
                        href={dashboardPathForRole(user.role)}
                        onClick={() => setOpen(false)}
                      />
                    }
                  >
                    Dashboard
                  </Button>
                )}
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={handleLogout}
                >
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="secondary"
                  className="rounded-full bg-accent text-accent-foreground hover:bg-accent/80"
                  nativeButton={false}
                  render={<Link href="/organizer" onClick={() => setOpen(false)} />}
                >
                  Become an Organizer
                </Button>
                <Button
                  className="rounded-full"
                  nativeButton={false}
                  render={<Link href="/login" onClick={() => setOpen(false)} />}
                >
                  Log in
                </Button>
                <Button
                  variant="outline"
                  className="rounded-full"
                  nativeButton={false}
                  render={<Link href="/register" onClick={() => setOpen(false)} />}
                >
                  Sign up
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

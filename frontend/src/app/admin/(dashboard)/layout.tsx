import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin" && user.role !== "moderator")
    redirect("/admin/login");

  const isAdmin = user.role === "admin";
  const nav = [
    { href: "/admin", label: "Overview" },
    { href: "/admin/organizations", label: "Organizations" },
    { href: "/admin/events", label: "Events" },
    ...(isAdmin ? [{ href: "/admin/users", label: "Users" }] : []),
    { href: "/admin/audit-logs", label: "Audit Log" },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:px-10">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {isAdmin ? "Admin Dashboard" : "Moderator Dashboard"}
        </h1>
      </div>
      <nav className="mt-6 flex flex-wrap gap-2 border-b border-border/60 pb-4">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-full border border-border px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="mt-8">{children}</div>
    </main>
  );
}

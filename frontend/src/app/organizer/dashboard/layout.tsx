import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

const NAV = [
  { href: "/organizer/dashboard", label: "Overview" },
  { href: "/organizer/dashboard/events/new", label: "New Event" },
  { href: "/organizer/dashboard/orders", label: "Orders" },
  { href: "/organizer/dashboard/staff", label: "Staff" },
];

export default async function OrganizerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/organizer/login");
  if (user.role !== "organizer") redirect("/organizer/login");

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:px-10">
      <h1 className="font-heading text-2xl font-semibold tracking-tight">
        Organizer Dashboard
      </h1>
      <nav className="mt-6 flex flex-wrap gap-2 border-b border-border/60 pb-4">
        {NAV.map((item) => (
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

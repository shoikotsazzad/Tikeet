import Link from "next/link";
import { EventCard } from "@/components/EventCard";
import { getPublicEvents } from "@/lib/server-data";

function pillClass(active: boolean) {
  return `rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
    active
      ? "border-primary bg-primary text-primary-foreground"
      : "border-border text-muted-foreground hover:bg-muted"
  }`;
}

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const allEvents = await getPublicEvents();
  const categories = Array.from(
    new Set(allEvents.map((e) => e.category)),
  ).sort();
  const events = category
    ? allEvents.filter((e) => e.category === category)
    : allEvents;

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-7xl px-6 py-12 sm:px-10">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          Events
        </h1>
        <p className="mt-2 text-muted-foreground">
          Discover what&apos;s happening across Bangladesh.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/events" className={pillClass(!category)}>
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c}
              href={`/events?category=${encodeURIComponent(c)}`}
              className={pillClass(category === c)}
            >
              {c}
            </Link>
          ))}
        </div>

        {events.length === 0 ? (
          <p className="mt-16 text-center text-muted-foreground">
            No events found in this category yet.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

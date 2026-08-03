import Link from "next/link";
import { EventCard } from "@/components/EventCard";
import { getPublicEvents } from "@/lib/server-data";

const ACTIVITY_CATEGORIES = ["Sports", "Workshop", "Gaming", "Tech", "Quiz"];

function pillClass(active: boolean) {
  return `rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
    active
      ? "border-primary bg-primary text-primary-foreground"
      : "border-border text-muted-foreground hover:bg-muted"
  }`;
}

export default async function ActivitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const allEvents = await getPublicEvents();
  const activityEvents = allEvents.filter((e) =>
    ACTIVITY_CATEGORIES.includes(e.category),
  );
  const events = category
    ? activityEvents.filter((e) => e.category === category)
    : activityEvents;

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-7xl px-6 py-12 sm:px-10">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          Activities
        </h1>
        <p className="mt-2 text-muted-foreground">
          Hands-on activities — sports, workshops, gaming, and tech.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/activities" className={pillClass(!category)}>
            All
          </Link>
          {ACTIVITY_CATEGORIES.map((c) => (
            <Link
              key={c}
              href={`/activities?category=${encodeURIComponent(c)}`}
              className={pillClass(category === c)}
            >
              {c}
            </Link>
          ))}
        </div>

        {events.length === 0 ? (
          <p className="mt-16 text-center text-muted-foreground">
            No activities found in this category yet.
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

import Link from "next/link";
import { HeroCarousel } from "@/components/HeroCarousel";
import { EventCard } from "@/components/EventCard";
import { FAQAccordion } from "@/components/FAQAccordion";
import { getPublicEvents } from "@/lib/server-data";

export default async function HomePage() {
  const [allEvents, featuredEvents] = await Promise.all([
    getPublicEvents(),
    getPublicEvents({ featured: true }),
  ]);

  const upcomingEvents = allEvents
    .slice()
    .sort(
      (a, b) =>
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
    )
    .slice(0, 6);

  return (
    <main className="flex flex-1 flex-col">
      <HeroCarousel />

      <section className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">
            Upcoming Events
          </h2>
          <Link
            href="/events"
            className="text-sm font-medium text-primary hover:underline"
          >
            View All
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {upcomingEvents.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      </section>

      {featuredEvents.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-semibold tracking-tight">
              Featured Events
            </h2>
            <Link
              href="/events"
              className="text-sm font-medium text-primary hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredEvents.slice(0, 6).map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        </section>
      )}

      <FAQAccordion />
    </main>
  );
}

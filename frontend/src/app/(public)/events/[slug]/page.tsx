import Image from "next/image";
import { notFound } from "next/navigation";
import { CalendarDays, MapPin } from "lucide-react";
import { getEventBySlug } from "@/lib/server-data";
import { formatEventDate } from "@/lib/format";
import { resolveImageUrl } from "@/lib/api";
import { CheckoutPanel } from "./checkout-panel";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  return (
    <main className="flex-1">
      <div className="relative h-64 w-full sm:h-96">
        <Image
          src={resolveImageUrl(event.bannerImage)}
          alt={event.title}
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
      </div>
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-6 py-10 sm:px-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <p className="text-sm font-medium text-primary">{event.category}</p>
          <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight">
            {event.title}
          </h1>
          <div className="mt-4 flex flex-col gap-2 text-muted-foreground">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4" />
              {formatEventDate(event)}
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="size-4" />
              {event.venue}
            </div>
          </div>
          {event.description && (
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-foreground/90">
              {event.description}
            </p>
          )}
        </div>
        <div>
          <CheckoutPanel event={event} />
        </div>
      </div>
    </main>
  );
}

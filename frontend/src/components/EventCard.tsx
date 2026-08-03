import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Tag } from "lucide-react";
import { resolveImageUrl } from "@/lib/api";
import {
  computeSaleStatus,
  eventDayMonth,
  formatPriceRange,
} from "@/lib/format";
import type { EventSummary } from "@/lib/types";

const SALE_STATUS_LABEL: Record<string, string> = {
  on_sale: "On Sale",
  selling_fast: "Selling Fast",
  sold_out: "Sold Out",
};

const SALE_STATUS_CLASS: Record<string, string> = {
  on_sale: "bg-primary text-primary-foreground hover:bg-primary",
  selling_fast: "bg-accent text-accent-foreground hover:bg-accent",
  sold_out: "bg-destructive text-destructive-foreground hover:bg-destructive",
};

interface EventCardProps {
  event: EventSummary;
}

export function EventCard({ event }: EventCardProps) {
  const saleStatus = computeSaleStatus(event);
  const { day, month } = eventDayMonth(event);

  return (
    <Link href={`/events/${event.slug}`} className="block h-full">
      <Card className="h-full py-0 transition-shadow hover:shadow-lg">
        <div className="relative h-40 overflow-hidden rounded-t-xl">
          <Image
            src={resolveImageUrl(event.bannerImage)}
            alt={event.title}
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          />
          <Badge className="absolute top-3 left-3 bg-white/90 text-neutral-900 hover:bg-white/90">
            {event.category}
          </Badge>
          <Badge className={`absolute top-3 right-3 ${SALE_STATUS_CLASS[saleStatus]}`}>
            {SALE_STATUS_LABEL[saleStatus]}
          </Badge>
        </div>
        <CardContent className="flex flex-col gap-3 py-4">
          <h3 className="font-heading text-base font-medium leading-snug">
            {event.title}
          </h3>
          <div className="flex items-center gap-3">
            <div className="flex w-12 shrink-0 flex-col items-center rounded-lg bg-muted py-1.5">
              <span className="text-lg leading-none font-bold">{day}</span>
              <span className="mt-0.5 text-[10px] leading-none font-medium text-muted-foreground">
                {month}
              </span>
            </div>
            <div className="flex min-w-0 flex-col gap-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <MapPin className="size-3.5 shrink-0" />
                <span className="truncate">{event.venue}</span>
              </div>
              <div className="flex items-center gap-1.5 font-semibold text-primary">
                <Tag className="size-3.5 shrink-0" />
                {formatPriceRange(event)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

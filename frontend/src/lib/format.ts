import type { EventSummary } from "./types";

export function formatEventDate(event: Pick<EventSummary, "startDate" | "endDate">): string {
  const start = new Date(event.startDate);
  const startStr = start.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  if (!event.endDate) return startStr;

  const end = new Date(event.endDate);
  if (start.toDateString() === end.toDateString()) return startStr;

  const sameMonthYear =
    start.getMonth() === end.getMonth() &&
    start.getFullYear() === end.getFullYear();
  const endStr = sameMonthYear
    ? end.toLocaleDateString("en-US", { day: "numeric", year: "numeric" })
    : end.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
  return `${startStr} – ${endStr}`;
}

export function formatPriceRange(
  event: Pick<EventSummary, "ticketTypes">,
): string {
  const prices = event.ticketTypes.map((t) => t.price);
  if (prices.length === 0) return "TBA";

  const min = Math.min(...prices);
  const max = Math.max(...prices);

  if (max === 0) return "Free";
  if (min === 0) return `Free – ৳${max.toLocaleString()}`;
  if (min === max) return `৳${min.toLocaleString()}`;
  return `৳${min.toLocaleString()} – ৳${max.toLocaleString()}`;
}

export type SaleStatus = "on_sale" | "selling_fast" | "sold_out";

export function computeSaleStatus(
  event: Pick<EventSummary, "ticketTypes">,
): SaleStatus {
  const totalQuantity = event.ticketTypes.reduce((sum, t) => sum + t.quantity, 0);
  const totalSold = event.ticketTypes.reduce((sum, t) => sum + t.sold, 0);
  if (totalQuantity === 0) return "on_sale";

  const ratio = totalSold / totalQuantity;
  if (ratio >= 1) return "sold_out";
  if (ratio >= 0.85) return "selling_fast";
  return "on_sale";
}

export function eventDayMonth(
  event: Pick<EventSummary, "startDate">,
): { day: string; month: string } {
  const start = new Date(event.startDate);
  return {
    day: String(start.getDate()),
    month: start.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
  };
}

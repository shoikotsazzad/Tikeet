import "server-only";
import type { EventSummary, Faq } from "./types";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000";

export async function getPublicEvents(params?: {
  category?: string;
  featured?: boolean;
}): Promise<EventSummary[]> {
  const search = new URLSearchParams();
  if (params?.category) search.set("category", params.category);
  if (params?.featured) search.set("featured", "true");
  const qs = search.toString();
  const res = await fetch(`${BACKEND_URL}/events${qs ? `?${qs}` : ""}`, {
    cache: "no-store",
  });
  if (!res.ok) return [];
  return res.json();
}

export async function getEventBySlug(
  slug: string,
): Promise<EventSummary | null> {
  const res = await fetch(`${BACKEND_URL}/events/${slug}`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}

export async function getFaqs(): Promise<Faq[]> {
  const res = await fetch(`${BACKEND_URL}/faqs`, { cache: "no-store" });
  if (!res.ok) return [];
  return res.json();
}

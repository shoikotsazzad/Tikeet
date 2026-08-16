"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { apiFetch, ApiError, resolveImageUrl } from "@/lib/api";
import type { Category, EventSummary } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TicketTypeRow {
  _id?: string;
  name: string;
  price: number;
  quantity: number;
}

function toDateInputValue(iso?: string) {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export function EventForm({
  mode,
  initialEvent,
}: {
  mode: "create" | "edit";
  initialEvent?: EventSummary;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialEvent?.title ?? "");
  const [category, setCategory] = useState(initialEvent?.category ?? "");
  const [venue, setVenue] = useState(initialEvent?.venue ?? "");
  const [startDate, setStartDate] = useState(
    toDateInputValue(initialEvent?.startDate),
  );
  const [endDate, setEndDate] = useState(
    toDateInputValue(initialEvent?.endDate),
  );
  const [description, setDescription] = useState(
    initialEvent?.description ?? "",
  );
  const [ticketTypes, setTicketTypes] = useState<TicketTypeRow[]>(
    initialEvent?.ticketTypes?.length
      ? initialEvent.ticketTypes.map((t) => ({
          _id: t._id,
          name: t.name,
          price: t.price,
          quantity: t.quantity,
        }))
      : [{ name: "General", price: 0, quantity: 100 }],
  );
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    apiFetch("/categories").then(setCategories);
  }, []);

  function updateTicketType(
    index: number,
    patch: Partial<TicketTypeRow>,
  ) {
    setTicketTypes((rows) =>
      rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  }

  function addTicketType() {
    setTicketTypes((rows) => [
      ...rows,
      { name: "", price: 0, quantity: 50 },
    ]);
  }

  function removeTicketType(index: number) {
    setTicketTypes((rows) => rows.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        title,
        category,
        venue,
        startDate,
        endDate: endDate || undefined,
        description: description || undefined,
        ticketTypes,
      };

      let event: EventSummary;
      if (mode === "create") {
        event = await apiFetch("/events", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      } else {
        event = await apiFetch(`/events/${initialEvent!._id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      }

      if (bannerFile) {
        const formData = new FormData();
        formData.append("file", bannerFile);
        await apiFetch(`/events/${event._id}/banner`, {
          method: "POST",
          body: formData,
        });
      }

      router.push(`/organizer/dashboard/events/${event._id}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Something went wrong",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="title">Event title</Label>
          <Input
            id="title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="category">Category</Label>
          <Select value={category} onValueChange={(v) => setCategory(v ?? "")}>
            <SelectTrigger id="category" className="w-full">
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c._id} value={c.name}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="venue">Venue</Label>
        <Input
          id="venue"
          required
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="startDate">Start date</Label>
          <Input
            id="startDate"
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="endDate">End date (optional)</Label>
          <Input
            id="endDate"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="banner">Banner image</Label>
        {initialEvent?.bannerImage && !bannerFile && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={resolveImageUrl(initialEvent.bannerImage)}
            alt=""
            className="mb-2 h-32 w-full max-w-sm rounded-md object-cover"
          />
        )}
        <Input
          id="banner"
          type="file"
          accept="image/*"
          onChange={(e) => setBannerFile(e.target.files?.[0] ?? null)}
        />
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <Label>Ticket types</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={addTicketType}
          >
            <Plus /> Add type
          </Button>
        </div>
        <div className="flex flex-col gap-3">
          {ticketTypes.map((row, index) => (
            <div
              key={index}
              className="grid grid-cols-1 gap-2 rounded-lg border border-border p-3 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end"
            >
              <div className="flex flex-col gap-1">
                <Label className="text-xs">Name</Label>
                <Input
                  required
                  value={row.name}
                  onChange={(e) =>
                    updateTicketType(index, { name: e.target.value })
                  }
                />
              </div>
              <div className="flex flex-col gap-1">
                <Label className="text-xs">Price (৳)</Label>
                <Input
                  type="number"
                  min={0}
                  required
                  value={row.price}
                  onChange={(e) =>
                    updateTicketType(index, {
                      price: Number(e.target.value),
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-1">
                <Label className="text-xs">Quantity</Label>
                <Input
                  type="number"
                  min={1}
                  required
                  value={row.quantity}
                  onChange={(e) =>
                    updateTicketType(index, {
                      quantity: Number(e.target.value),
                    })
                  }
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={ticketTypes.length === 1}
                onClick={() => removeTicketType(index)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={saving} className="h-10 w-fit rounded-full px-8">
        {saving
          ? "Saving…"
          : mode === "create"
            ? "Submit for review"
            : "Save changes"}
      </Button>
    </form>
  );
}

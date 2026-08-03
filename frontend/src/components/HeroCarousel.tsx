"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const slides = [
  {
    id: 1,
    title: "Goal Rush 2026",
    date: "Sep 17–25, 2026 · DBOX Sports Complex, Dhaka",
    image: "/banner1.webp",
  },
  {
    id: 2,
    title: "Resistance Cinema Fest",
    date: "Jun 26, 2026 · TSC, Dhaka University",
    image: "/banner2.jpeg",
  },
  {
    id: 3,
    title: "CA Bangladesh Accounting Day Run 2026",
    date: "Nov 6, 2026 · Hatirjheel Amphitheatre",
    image: "/banner3.webp",
  },
  {
    id: 4,
    title: "The Art of Rock 5",
    date: "Aug 1, 2026 · KIB Auditorium",
    image: "/banner4.png",
  },
  {
    id: 5,
    title: "FRIENDS: Food. Fun.",
    date: "Jul 30, 2026 · Crowne Plaza, Dhaka Gulshan",
    image: "/banner5.jpeg",
  },
  {
    id: 6,
    title: "Anime Fest: Limited Realm 2026",
    date: "Sep 12, 2026 · ICCB, Dhaka",
    image: "/banner6.jpg",
  },
];

const AUTOPLAY_INTERVAL_MS = 4500;

export function HeroCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const autoplayTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const stopAutoplay = useCallback(() => {
    if (autoplayTimer.current) clearInterval(autoplayTimer.current);
  }, []);

  const startAutoplay = useCallback(() => {
    stopAutoplay();
    autoplayTimer.current = setInterval(() => {
      emblaApi?.scrollNext();
    }, AUTOPLAY_INTERVAL_MS);
  }, [emblaApi, stopAutoplay]);

  useEffect(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", () => setSelectedIndex(emblaApi.selectedScrollSnap()));
    startAutoplay();
    return stopAutoplay;
  }, [emblaApi, startAutoplay, stopAutoplay]);

  const current = slides[selectedIndex];

  return (
    <section className="border-b border-border/60 bg-secondary/30">
      <div
        className="group relative mx-auto max-w-7xl overflow-hidden"
        onMouseEnter={stopAutoplay}
        onMouseLeave={startAutoplay}
      >
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex">
            {slides.map((slide, index) => (
              <div
                key={slide.id}
                className="relative aspect-8/3 min-w-0 flex-none basis-full"
              >
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  priority={index === 0}
                  className="object-cover"
                  sizes="100vw"
                />
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={scrollPrev}
          aria-label="Previous slide"
          className="absolute top-1/2 left-4 -translate-y-1/2 rounded-full bg-white/90 p-2 opacity-0 shadow-lg transition-opacity group-hover:opacity-100"
        >
          <ChevronLeft className="size-5 text-neutral-900" />
        </button>
        <button
          type="button"
          onClick={scrollNext}
          aria-label="Next slide"
          className="absolute top-1/2 right-4 -translate-y-1/2 rounded-full bg-white/90 p-2 opacity-0 shadow-lg transition-opacity group-hover:opacity-100"
        >
          <ChevronRight className="size-5 text-neutral-900" />
        </button>

        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              onClick={() => emblaApi?.scrollTo(index)}
              className={`h-1.5 rounded-full shadow transition-all ${
                index === selectedIndex ? "w-6 bg-white" : "w-1.5 bg-white/60"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <div>
          <p className="font-heading text-lg font-semibold leading-snug">
            {current.title}
          </p>
          <p className="text-sm text-muted-foreground">{current.date}</p>
        </div>
        <Button
          className="h-10 shrink-0 rounded-full bg-accent px-6 text-accent-foreground hover:bg-accent/85"
          nativeButton={false}
          render={<Link href="/events" />}
        >
          Get Tickets
        </Button>
      </div>
    </section>
  );
}

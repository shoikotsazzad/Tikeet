export default function AboutPage() {
  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-3xl px-6 py-16 sm:px-10">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          About Tikeet
        </h1>

        <section className="mt-10">
          <h2 className="text-lg font-semibold">Our Story</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Tikeet started with a simple frustration: buying a ticket to a
            local event in Bangladesh usually meant a Facebook post, a manual
            bKash transfer, and a lot of hoping the organizer remembered your
            name at the door. We built Tikeet to make that process feel as
            reliable as booking a flight — from a single, modern place to
            discover events, buy tickets, and get scanned in with a QR code.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold">Our Mission</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            We want every event organizer in Bangladesh — from a school quiz
            club to a national concert promoter — to have professional-grade
            ticketing tools without the overhead. And we want every attendee
            to trust that the ticket in their hand (or phone) is real,
            verified, and will get them through the door without a hassle.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold">The Team</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            We&apos;re a small team based in Dhaka, working closely with the
            organizers and venues who use Tikeet every week. Every feature we
            build — from bKash payment verification to the staff scanner —
            comes directly from feedback at real events.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold">Questions?</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Reach out any time on our{" "}
            <a href="/contact" className="text-primary hover:underline">
              Contact page
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}

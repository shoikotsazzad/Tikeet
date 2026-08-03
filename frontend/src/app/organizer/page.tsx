import Link from "next/link";
import { CheckCircle2, ClipboardCheck, MessageCircle, Timer } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default async function OrganizerLandingPage() {
  const user = await getCurrentUser();
  const isOrganizer = user?.role === "organizer";

  return (
    <main className="flex-1">
      <section className="border-b border-border/60 bg-secondary/30 px-6 py-20 text-center sm:px-10">
        <h1 className="font-heading text-4xl font-semibold tracking-tight sm:text-5xl">
          Sell tickets your way
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
          Create your event, set your ticket types, and let Tikeet handle
          bKash payment verification, QR tickets, and check-in — all from one
          dashboard.
        </p>
        <div className="mt-8">
          {isOrganizer ? (
            <Button
              size="lg"
              className="h-11 rounded-full px-8"
              nativeButton={false}
              render={<Link href="/organizer/dashboard" />}
            >
              Go to my dashboard
            </Button>
          ) : (
            <>
              <Button
                size="lg"
                className="h-11 rounded-full px-8"
                nativeButton={false}
                render={<Link href="/organizer/register" />}
              >
                Register as an Organizer
              </Button>
              <p className="mt-4 text-sm text-muted-foreground">
                Already an organizer?{" "}
                <Link
                  href="/organizer/login"
                  className="font-medium text-primary hover:underline"
                >
                  Log in
                </Link>
              </p>
            </>
          )}
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 py-16 sm:px-10">
        <h2 className="text-center font-heading text-2xl font-semibold tracking-tight">
          Rules &amp; How It Works
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Card>
            <CardContent className="flex flex-col gap-3 pt-6">
              <ClipboardCheck className="size-6 text-primary" />
              <h3 className="font-semibold">Nothing goes live automatically</h3>
              <p className="text-sm text-muted-foreground">
                Every organizer verification and every event submission is
                reviewed by our team before it appears publicly. This keeps
                the platform trustworthy for attendees.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex flex-col gap-3 pt-6">
              <CheckCircle2 className="size-6 text-primary" />
              <h3 className="font-semibold">What we review</h3>
              <p className="text-sm text-muted-foreground">
                Legitimacy of your organization, banner and content quality,
                clear pricing, and your verification documents. Vague or
                low-quality submissions are sent back with notes.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex flex-col gap-3 pt-6">
              <Timer className="size-6 text-primary" />
              <h3 className="font-semibold">Review turnaround</h3>
              <p className="text-sm text-muted-foreground">
                Reviews are typically completed within 2–3 business days.
                You&apos;ll get a decision by email either way.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex flex-col gap-3 pt-6">
              <MessageCircle className="size-6 text-primary" />
              <h3 className="font-semibold">Large or unusual event?</h3>
              <p className="text-sm text-muted-foreground">
                Multi-day festivals, ticketed conferences, or anything
                unusual — reach out on our{" "}
                <Link href="/contact" className="text-primary hover:underline">
                  Contact page
                </Link>{" "}
                before you submit, and we&apos;ll help you plan it out.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}

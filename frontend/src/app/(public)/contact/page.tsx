import { Mail, MapPin, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ContactForm } from "./contact-form";

const CONTACT_ITEMS = [
  { icon: MapPin, label: "Location", value: "Dhaka, Bangladesh" },
  { icon: Mail, label: "Email", value: "hello@tikeet.com" },
  { icon: Phone, label: "Phone", value: "+880 1XXX-XXXXXX" },
];

export default function ContactPage() {
  return (
    <main className="flex-1 bg-muted/30">
      <div className="mx-auto grid w-full max-w-5xl gap-6 px-6 py-16 sm:px-10 lg:grid-cols-2 lg:gap-10">
        <Card className="h-fit">
          <CardContent className="pt-8 pb-8">
            <h1 className="font-heading text-3xl font-semibold tracking-tight">
              Contact Us
            </h1>
            <p className="mt-3 text-muted-foreground">
              Questions about an order, an event, or becoming an organizer?
              Send us a message and we&apos;ll get back to you within 1–2
              business days.
            </p>

            <div className="mt-8 flex flex-col gap-4">
              {CONTACT_ITEMS.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-sm font-medium">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <ContactForm />
      </div>
    </main>
  );
}

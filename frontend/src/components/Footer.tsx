import Link from "next/link";
import Image from "next/image";
import { Globe, Mail, Share2 } from "lucide-react";

const quickLinks = [
  { href: "/events", label: "Events" },
  { href: "/activities", label: "Activities" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
];

const organizerLinks = [
  { href: "/organizer", label: "Become an Organizer" },
  { href: "/organizer", label: "How It Works" },
  { href: "/contact", label: "Organizer Support" },
];

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-secondary/40">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight">
            <Image
              src="/logo.png"
              alt="Tikeet"
              width={32}
              height={32}
              className="size-8 rounded-full"
            />
            Tikeet
          </div>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Bangladesh&apos;s modern event ticketing platform — discover
            events, book tickets, and check in with a QR code.
          </p>
          <div className="mt-4 flex gap-3 text-muted-foreground">
            <Globe className="size-4 hover:text-foreground" />
            <Mail className="size-4 hover:text-foreground" />
            <Share2 className="size-4 hover:text-foreground" />
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Quick Links</h3>
          <ul className="mt-3 space-y-2">
            {quickLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold">For Organizers</h3>
          <ul className="mt-3 space-y-2">
            {organizerLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Contact</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Dhaka, Bangladesh</li>
            <li>hello@tikeet.com</li>
            <li>+880 1XXX-XXXXXX</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/60 px-4 py-4 text-center text-xs text-muted-foreground sm:px-6 lg:px-8">
        © {new Date().getFullYear()} Tikeet. All rights reserved.
      </div>
    </footer>
  );
}

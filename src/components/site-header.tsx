import { Link } from "@tanstack/react-router";
import { MessageCircle, Phone } from "lucide-react";

import {
  BUSINESS_PHONE_TEL,
  GENERAL_WHATSAPP_URL,
} from "@/lib/booking";

const navigation = [
  { label: "Services", href: "#services" },
  { label: "Pricing", href: "#pricing" },
  { label: "Reviews", href: "#reviews" },
  { label: "Book Now", href: "#book" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur-md">
      <div className="section-shell flex h-16 items-center justify-between gap-3 sm:h-[4.5rem]">
        <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label="Om AC Repair & Service home">
          <img src="/favicon.svg" alt="" width={42} height={42} className="size-10 shrink-0 sm:size-11" />
          <span className="min-w-0">
            <span className="block truncate font-display text-sm font-bold tracking-tight text-foreground sm:text-base">
              Om AC Repair <span className="text-primary">&</span> Service
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground sm:block">
              Gurugram doorstep experts
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {navigation.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a
          href={BUSINESS_PHONE_TEL}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-3 text-xs font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 sm:h-11 sm:px-4 sm:text-sm"
          aria-label="Call Om AC Repair and Service at +91 95607 60150"
        >
          <Phone className="size-4" aria-hidden="true" />
          <span className="hidden xs:inline sm:inline">095607 60150</span>
          <span className="sm:hidden">Call Now</span>
        </a>
      </div>

      <nav className="border-t bg-card md:hidden" aria-label="Quick navigation">
        <div className="section-shell flex h-10 items-center justify-between gap-3 text-[11px] font-bold">
          {navigation.map((item) => (
            <a key={item.label} href={item.href} className="whitespace-nowrap py-2 text-muted-foreground">
              {item.label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}

export function MobileActionBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t bg-card/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_-18px_var(--navy)] backdrop-blur-md md:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-2 gap-2.5">
        <a
          href={BUSINESS_PHONE_TEL}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-3 text-sm font-extrabold text-primary-foreground"
        >
          <Phone className="size-5" aria-hidden="true" /> Call Now
        </a>
        <a
          href={GENERAL_WHATSAPP_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-whatsapp px-3 text-sm font-extrabold text-whatsapp-foreground"
        >
          <MessageCircle className="size-5" aria-hidden="true" /> WhatsApp Book
        </a>
      </div>
    </div>
  );
}

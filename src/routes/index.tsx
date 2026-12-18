import { useState } from "react";
import {
  createFileRoute,
  Link,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import {
  AirVent,
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Droplets,
  IndianRupee,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Star,
  Wrench,
  Zap,
} from "lucide-react";

import { BookingForm } from "@/components/booking-form";
import { MobileActionBar, SiteHeader } from "@/components/site-header";
import {
  BUSINESS_PHONE_TEL,
  GENERAL_WHATSAPP_URL,
  GOOGLE_MAPS_URL,
  SERVICE_FILTERS,
} from "@/lib/booking";
import { publicServicesQueryOptions } from "@/lib/queries";

const brands = [
  "Daikin",
  "Voltas",
  "LG",
  "Hitachi",
  "Blue Star",
  "O General",
  "Lloyd",
  "Carrier",
  "Samsung",
  "Panasonic",
  "Mitsubishi",
  "Godrej",
  "Haier",
  "Whirlpool",
];

const areas = [
  "Palam Vihar",
  "New Palam Vihar",
  "Sector 5",
  "Sector 2",
  "Sector 3",
  "Sector 21",
  "Sector 22",
  "Sector 23",
  "Carterpuri",
  "Nearby Gurugram sectors",
];

const reviews = [
  {
    name: "Rohit S.",
    area: "Palam Vihar",
    text: "The technician reached in about 15–20 minutes and quickly found why our split AC was not cooling properly.",
  },
  {
    name: "Neha K.",
    area: "Sector 5",
    text: "They cleared the blockage and fixed the PVC drain line neatly. The indoor unit has stopped dripping water.",
  },
  {
    name: "Amit V.",
    area: "New Palam Vihar",
    text: "Careful uninstallation and reinstallation at my new place. The piping and finishing were handled properly.",
  },
  {
    name: "Sunita R.",
    area: "Sector 22",
    text: "The inspection and repair cost were explained before work started. The pricing felt clear and straightforward.",
  },
];

const faqs = [
  {
    question: "Is there a visiting or inspection charge?",
    answer:
      "No / less cooling inspection and fix starts at ₹299. After diagnosis, the technician explains the repair required and its estimated cost before starting chargeable work.",
  },
  {
    question: "Can a technician really arrive in 15–20 minutes?",
    answer:
      "That is our target for nearby Palam Vihar locations when a local technician is available. Traffic, weather and your exact location can affect arrival; call or WhatsApp for the current dispatch estimate.",
  },
  {
    question: "Do you provide a warranty on gas refilling?",
    answer:
      "Any applicable warranty depends on the gas type, leak condition and repair performed. The technician will inspect first and explain the quote and applicable warranty before refilling.",
  },
  {
    question: "Do you handle higher-floor AC installations?",
    answer:
      "Yes, share your floor, balcony access and outdoor-unit location while booking. The technician will confirm safe access and any special equipment needed before the installation.",
  },
  {
    question: "What are your working hours?",
    answer:
      "Monday: 8:30 AM–10:30 PM. Tuesday: 8:30 AM–9:00 PM. Wednesday–Sunday: 8:00 AM–10:30 PM. Emergency requests can be sent through the booking form or WhatsApp during these hours.",
  },
];

export const Route = createFileRoute("/")({
  validateSearch: z.object({
    category: z.string().default("All").catch("All"),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicServicesQueryOptions()),
  pendingComponent: IndexPending,
  errorComponent: IndexError,
  notFoundComponent: IndexNotFound,
  head: () => ({
    meta: [
      { title: "AC Repair in Gurugram | Om AC Repair & Service" },
      {
        name: "description",
        content:
          "AC not cooling? Book expert split, window, cassette and central AC repair in Gurugram. 4.8★ rated local technicians, transparent prices and same-day service.",
      },
      { property: "og:title", content: "Expert AC Repair at Your Doorstep in Gurugram" },
      {
        property: "og:description",
        content:
          "Fast local AC repair, installation, jet-pump cleaning and gas refilling from Om AC Repair & Service.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "HVACBusiness",
          name: "Om AC Repair & Service",
          telephone: "+919560760150",
          address: {
            "@type": "PostalAddress",
            streetAddress: "Shop No. 111, Palam Vihar Road, Chowk, near Sector 5",
            addressLocality: "Gurugram",
            addressRegion: "Haryana",
            postalCode: "122017",
            addressCountry: "IN",
          },
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: "4.8",
            bestRating: "5",
            ratingCount: "706",
          },
          openingHours: [
            "Mo 08:30-22:30",
            "Tu 08:30-21:00",
            "We-Su 08:00-22:30",
          ],
          areaServed: areas,
          sameAs: [GOOGLE_MAPS_URL],
        }),
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data: services } = useSuspenseQuery(publicServicesQueryOptions());
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [chosenService, setChosenService] = useState("");
  const activeCategory = SERVICE_FILTERS.includes(search.category as (typeof SERVICE_FILTERS)[number])
    ? search.category
    : "All";
  const filteredServices =
    activeCategory === "All" ? services : services.filter((service) => service.category === activeCategory);
  const selectedService = chosenService || services[0]?.name || "";

  function bookService(serviceName: string) {
    setChosenService(serviceName);
    document.getElementById("book")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-background pb-24 md:pb-0">
      <SiteHeader />

      <main>
        <section className="relative isolate overflow-hidden border-b bg-ice">
          <div className="hero-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-24 -top-24 -z-10 size-80 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
          <div className="section-shell grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:py-20">
            <div>
              <div className="inline-flex max-w-full items-start gap-2 rounded-full border border-rating/25 bg-rating/10 px-3 py-2 text-[11px] font-extrabold leading-5 text-foreground sm:items-center sm:text-xs">
                <Star className="mt-0.5 size-4 shrink-0 fill-current text-rating sm:mt-0" aria-hidden="true" />
                <span>4.8 Rated (706+ Google Reviews) • 15–20 Min Arrival in Palam Vihar</span>
              </div>

              <h1 className="mt-5 max-w-3xl font-display text-[2.15rem] font-extrabold leading-[1.14] tracking-[-0.045em] text-foreground sm:text-5xl lg:text-[3.55rem]">
                AC Not Cooling? Expert Repair at Your Doorstep in <span className="text-primary">Gurugram.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-[15px] leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                Split, Window, Cassette and Central AC repair, installation, deep cleaning and gas refilling—handled by experienced local technicians.
              </p>

              <div className="mt-7 grid gap-3 sm:flex sm:flex-wrap">
                <a
                  href="#book"
                  className="inline-flex h-13 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground shadow-lg shadow-primary/20 transition-transform hover:-translate-y-0.5 hover:bg-primary/90"
                >
                  Book a Technician Now <ArrowRight className="size-4" aria-hidden="true" />
                </a>
                <a
                  href={BUSINESS_PHONE_TEL}
                  className="inline-flex h-13 items-center justify-center gap-2 rounded-xl border border-primary/25 bg-card px-5 text-sm font-extrabold text-primary shadow-sm transition-colors hover:bg-secondary"
                >
                  <Phone className="size-4" aria-hidden="true" /> Call 095607 60150
                </a>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-4 border-t pt-6 sm:grid-cols-4">
                {[
                  { icon: BadgeCheck, top: "6+ Years", bottom: "Experience" },
                  { icon: IndianRupee, top: "Transparent", bottom: "Pricing" },
                  { icon: Wrench, top: "All Major", bottom: "Brands" },
                  { icon: Zap, top: "Same-Day", bottom: "Service" },
                ].map(({ icon: Icon, top, bottom }) => (
                  <div key={`${top}-${bottom}`} className="flex items-center gap-2.5">
                    <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
                    <p className="text-xs leading-5 text-muted-foreground">
                      <strong className="block font-extrabold text-foreground">{top}</strong>{bottom}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-primary/10 rotate-3" aria-hidden="true" />
              <div className="relative overflow-hidden rounded-[2rem] bg-navy p-6 text-primary-foreground soft-shadow sm:p-8">
                <div className="absolute -right-16 -top-16 size-48 rounded-full bg-primary/25 blur-2xl" aria-hidden="true" />
                <div className="relative flex items-center justify-between gap-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-primary-foreground/60">Doorstep AC care</p>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-success/20 px-2.5 py-1 text-[10px] font-bold text-primary-foreground">
                    <span className="size-1.5 rounded-full bg-rating" /> Same-day service
                  </span>
                </div>

                <div className="relative mx-auto my-8 flex aspect-[1.35] max-w-xs items-center justify-center">
                  <div className="absolute inset-0 rounded-full border border-primary-foreground/10" />
                  <div className="absolute inset-7 rounded-full border border-primary-foreground/10" />
                  <div className="relative flex size-32 items-center justify-center rounded-[2rem] bg-primary text-primary-foreground shadow-2xl shadow-primary/30 sm:size-36">
                    <AirVent className="size-20" strokeWidth={1.35} aria-hidden="true" />
                  </div>
                  <Snowflake className="absolute left-2 top-5 size-8 text-primary-foreground/45" aria-hidden="true" />
                  <Sparkles className="absolute bottom-5 right-2 size-7 text-rating" aria-hidden="true" />
                </div>

                <div className="relative grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-primary-foreground/10 bg-primary-foreground/5 p-4">
                    <p className="font-display text-3xl font-bold tracking-tight">15–20<span className="ml-1 text-sm">min</span></p>
                    <p className="mt-1 text-xs leading-5 text-primary-foreground/60">Target arrival nearby</p>
                  </div>
                  <div className="rounded-2xl border border-primary-foreground/10 bg-primary-foreground/5 p-4">
                    <p className="font-display text-3xl font-bold tracking-tight">4.8<span className="ml-1 text-rating">★</span></p>
                    <p className="mt-1 text-xs leading-5 text-primary-foreground/60">706+ Google reviews</p>
                  </div>
                </div>
                <p className="relative mt-5 flex items-center justify-center gap-2 text-center text-xs font-semibold text-primary-foreground/70">
                  <MapPin className="size-4 text-rating" aria-hidden="true" /> Palam Vihar & nearby Gurugram
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="scroll-mt-32 py-14 sm:py-20">
          <div className="section-shell">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Services & transparent rates</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.035em] text-foreground sm:text-4xl">The right fix, with the starting price upfront.</h2>
              <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
                Choose your AC issue below. Final pricing depends on inspection, parts and access conditions.
              </p>
            </div>

            <div className="-mx-4 mt-7 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0" role="group" aria-label="Filter services by category">
              <div className="flex min-w-max gap-2">
                {SERVICE_FILTERS.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => navigate({ to: ".", search: (previous) => ({ ...previous, category }) })}
                    aria-pressed={activeCategory === category}
                    className={`min-h-10 rounded-full border px-4 text-xs font-extrabold transition-colors ${
                      activeCategory === category
                        ? "border-primary bg-primary text-primary-foreground"
                        : "bg-card text-muted-foreground hover:border-primary/30 hover:text-primary"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div id="pricing" className="mt-5 grid scroll-mt-36 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredServices.map((service) => (
                <article key={service.id} className="group flex min-h-72 flex-col rounded-2xl border bg-card p-5 card-shadow transition-all hover:-translate-y-1 hover:border-primary/30 hover:soft-shadow sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                      <ServiceIcon category={service.category} />
                    </div>
                    <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-bold text-muted-foreground">{service.category}</span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold leading-7 tracking-tight text-foreground">{service.name}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{service.description}</p>
                  <div className="mt-auto pt-5">
                    <p className="font-display text-xl font-extrabold tracking-tight text-primary">{service.price_label}</p>
                    <button
                      type="button"
                      onClick={() => bookService(service.name)}
                      className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-primary/25 bg-secondary/60 px-4 text-sm font-extrabold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
                    >
                      Book This Service <ArrowRight className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {filteredServices.length === 0 && (
              <div className="mt-6 rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">No active services in this category. Please call us for help.</div>
            )}
          </div>
        </section>

        <section id="book" className="scroll-mt-32 border-y bg-secondary/40 py-14 sm:py-20">
          <div className="section-shell grid items-start gap-8 lg:grid-cols-[1fr_0.65fr] lg:gap-12">
            <BookingForm services={services} selectedService={selectedService} onServiceChange={setChosenService} />

            <aside className="space-y-4 lg:sticky lg:top-28">
              <div className="rounded-3xl bg-navy p-6 text-primary-foreground soft-shadow sm:p-7">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-rating text-rating-foreground">
                  <Zap className="size-6" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold tracking-tight">AC stopped suddenly?</h3>
                <p className="mt-3 text-sm leading-6 text-primary-foreground/65">
                  Choose “Emergency - ASAP” in the form, or speak directly with our local service team.
                </p>
                <a href={BUSINESS_PHONE_TEL} className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-foreground px-4 text-sm font-extrabold text-navy">
                  <Phone className="size-4" aria-hidden="true" /> Call 095607 60150
                </a>
                <a href={GENERAL_WHATSAPP_URL} target="_blank" rel="noreferrer" className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-whatsapp px-4 text-sm font-extrabold text-whatsapp-foreground">
                  <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp Us
                </a>
              </div>

              <div className="rounded-3xl border bg-card p-6 card-shadow">
                <h3 className="font-display text-lg font-bold">What happens next?</h3>
                <ol className="mt-5 space-y-5">
                  {[
                    ["1", "We receive your request", "Your booking appears instantly in our owner dispatch list."],
                    ["2", "We confirm the visit", "The team coordinates your location, issue and available slot."],
                    ["3", "Technician inspects", "The issue and any chargeable work are explained before repair."],
                  ].map(([number, title, text]) => (
                    <li key={number} className="grid grid-cols-[auto_1fr] gap-3">
                      <span className="flex size-7 items-center justify-center rounded-full bg-secondary text-xs font-extrabold text-primary">{number}</span>
                      <div><p className="text-sm font-extrabold">{title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{text}</p></div>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>
          </div>
        </section>

        <section id="reviews" className="scroll-mt-32 py-14 sm:py-20">
          <div className="section-shell">
            <div className="grid items-end gap-6 md:grid-cols-[1fr_auto]">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Trusted by Gurugram homes</p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.035em] sm:text-4xl">Local service. Genuine peace of mind.</h2>
              </div>
              <a href={GOOGLE_MAPS_URL} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border bg-card px-4 text-sm font-extrabold text-foreground hover:bg-muted">
                View / Leave a Google Review <Navigation className="size-4" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-8 grid gap-5 lg:grid-cols-[0.75fr_2fr]">
              <div className="flex flex-col justify-center rounded-3xl bg-navy p-7 text-primary-foreground soft-shadow">
                <div className="flex gap-1 text-rating" aria-label="4.8 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((star) => <Star key={star} className="size-5 fill-current" aria-hidden="true" />)}
                </div>
                <p className="mt-4 font-display text-5xl font-extrabold tracking-tight">4.8 <span className="text-xl text-primary-foreground/50">/ 5.0</span></p>
                <p className="mt-2 text-sm font-semibold text-primary-foreground/70">from 706+ Google Reviews</p>
                <p className="mt-5 border-t border-primary-foreground/10 pt-5 text-xs leading-6 text-primary-foreground/55">A local reputation built over 6+ years of doorstep AC service.</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {reviews.map((review) => (
                  <article key={review.name} className="rounded-2xl border bg-card p-5 card-shadow sm:p-6">
                    <div className="flex gap-1 text-rating" aria-label="5 star review theme">
                      {[0, 1, 2, 3, 4].map((star) => <Star key={star} className="size-3.5 fill-current" aria-hidden="true" />)}
                    </div>
                    <p className="mt-4 text-sm leading-7 text-foreground/85">“{review.text}”</p>
                    <div className="mt-5 flex items-center gap-3 border-t pt-4">
                      <span className="flex size-9 items-center justify-center rounded-full bg-secondary font-display text-xs font-bold text-primary">{review.name.charAt(0)}</span>
                      <div><p className="text-sm font-extrabold">{review.name}</p><p className="text-xs text-muted-foreground">{review.area}</p></div>
                      <BadgeCheck className="ml-auto size-4 text-success" aria-label="Customer feedback theme" />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-y bg-card py-14 sm:py-20">
          <div className="section-shell">
            <div className="text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">All major brands</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.035em] sm:text-4xl">Your AC brand is in good hands.</h2>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
              {brands.map((brand) => (
                <div key={brand} className="flex min-h-14 items-center justify-center gap-2 rounded-xl border bg-background px-3 text-center text-sm font-extrabold text-foreground/75">
                  <Snowflake className="size-3.5 shrink-0 text-primary" aria-hidden="true" /> {brand}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-14 sm:py-20">
          <div className="section-shell grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Service areas</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.035em]">Local technicians, close by.</h2>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">Doorstep AC service across Palam Vihar and surrounding Gurugram neighbourhoods.</p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                {areas.map((area) => (
                  <span key={area} className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-2 text-xs font-bold text-foreground/75">
                    <MapPin className="size-3.5 text-primary" aria-hidden="true" /> {area}
                  </span>
                ))}
              </div>
              <a href={GOOGLE_MAPS_URL} target="_blank" rel="noreferrer" className="mt-7 inline-flex items-center gap-2 text-sm font-extrabold text-primary hover:underline">
                Get directions to our shop <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </div>

            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Common questions</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.035em]">Before you book.</h2>
              <div className="mt-6 space-y-3">
                {faqs.map((faq) => (
                  <details key={faq.question} className="group rounded-2xl border bg-card px-5 card-shadow open:border-primary/25">
                    <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-4 text-left text-sm font-extrabold leading-6 text-foreground">
                      {faq.question}
                      <ChevronDown className="size-4 shrink-0 text-primary transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <p className="border-t pb-5 pt-4 text-sm leading-7 text-muted-foreground">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-primary py-10 text-primary-foreground sm:py-12">
          <div className="section-shell flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary-foreground/65">Need AC help today?</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">Let’s get your cooling back on.</h2>
            </div>
            <div className="grid w-full gap-3 sm:flex md:w-auto">
              <a href={BUSINESS_PHONE_TEL} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary-foreground px-5 text-sm font-extrabold text-primary"><Phone className="size-4" /> Call Now</a>
              <a href={GENERAL_WHATSAPP_URL} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-whatsapp px-5 text-sm font-extrabold text-whatsapp-foreground"><MessageCircle className="size-4" /> WhatsApp Book</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-navy pb-10 pt-12 text-primary-foreground sm:pt-16">
        <div className="section-shell grid gap-8 md:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div>
            <div className="flex items-center gap-3">
              <img src="/favicon.svg" alt="" width={44} height={44} className="size-11" loading="lazy" />
              <p className="font-display text-lg font-bold">Om AC Repair <span className="text-rating">&</span> Service</p>
            </div>
            <p className="mt-4 max-w-md text-sm leading-7 text-primary-foreground/60">Fast, Reliable AC Repair & Installation in Gurugram — Technicians at Your Door in 15–20 Mins.</p>
            <div className="mt-5 flex items-center gap-2 text-sm font-bold text-rating"><Star className="size-4 fill-current" /> 4.8 Google Rating <span className="text-primary-foreground/40">•</span> <span className="text-primary-foreground/65">6+ Years</span></div>
          </div>

          <div>
            <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary-foreground/45">Visit our shop</h2>
            <address className="mt-4 not-italic text-sm leading-7 text-primary-foreground/70">Shop No. 111, Palam Vihar Road, Chowk, near Sector 5, Gurugram, Haryana 122017</address>
            <a href={GOOGLE_MAPS_URL} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-extrabold text-primary-foreground hover:underline"><Navigation className="size-4 text-rating" /> Google Maps Directions</a>
          </div>

          <div>
            <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary-foreground/45">Working hours</h2>
            <div className="mt-4 space-y-2 text-xs leading-5 text-primary-foreground/70">
              <p className="flex justify-between gap-3"><span>Monday</span><span>8:30 AM – 10:30 PM</span></p>
              <p className="flex justify-between gap-3"><span>Tuesday</span><span>8:30 AM – 9:00 PM</span></p>
              <p className="flex justify-between gap-3"><span>Wed–Sunday</span><span>8:00 AM – 10:30 PM</span></p>
            </div>
            <div className="mt-5 flex gap-4 text-sm font-bold">
              <a href={BUSINESS_PHONE_TEL} className="inline-flex items-center gap-1.5 hover:underline"><Phone className="size-4" /> Call</a>
              <a href={GENERAL_WHATSAPP_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:underline"><MessageCircle className="size-4" /> WhatsApp</a>
            </div>
          </div>
        </div>
        <div className="section-shell mt-10 flex flex-col gap-3 border-t border-primary-foreground/10 pt-6 text-xs text-primary-foreground/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Om AC Repair & Service. All rights reserved.</p>
          <Link to="/admin" className="inline-flex items-center gap-1.5 transition-colors hover:text-primary-foreground"><ShieldCheck className="size-3.5" /> Owner Portal</Link>
        </div>
      </footer>

      <MobileActionBar />
    </div>
  );
}

function ServiceIcon({ category }: { category: string }) {
  if (category === "Cleaning & Maintenance") return <Sparkles className="size-5" aria-hidden="true" />;
  if (category === "Installation") return <AirVent className="size-5" aria-hidden="true" />;
  if (category === "Commercial / AMC") return <Building2 className="size-5" aria-hidden="true" />;
  if (category.includes("Leakage")) return <Droplets className="size-5" aria-hidden="true" />;
  return <Wrench className="size-5" aria-hidden="true" />;
}

function IndexPending() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4" role="status">
      <div className="text-center"><Snowflake className="mx-auto size-10 animate-spin text-primary" /><p className="mt-4 text-sm font-semibold text-muted-foreground">Loading AC services…</p></div>
    </div>
  );
}

function IndexError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center"><h1 className="font-display text-2xl font-bold">We couldn’t load the service list</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Please try again, or call 095607 60150 for immediate AC service.</p><button type="button" onClick={() => { router.invalidate(); reset(); }} className="mt-6 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground">Try again</button><a href={BUSINESS_PHONE_TEL} className="ml-2 mt-6 inline-flex rounded-xl border bg-card px-5 py-3 text-sm font-bold">Call us</a></div>
    </div>
  );
}

function IndexNotFound() {
  return <div className="flex min-h-screen items-center justify-center"><p className="text-sm text-muted-foreground">This service page is unavailable.</p><Link to="/" className="ml-3 font-bold text-primary">Go home</Link></div>;
}

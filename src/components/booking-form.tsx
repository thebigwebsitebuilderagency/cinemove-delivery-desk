import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  CheckCircle2,
  LoaderCircle,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import { createBooking } from "@/lib/public.functions";
import {
  AC_TYPES,
  BUSINESS_PHONE_TEL,
  URGENCY_OPTIONS,
  bookingInputSchema,
  buildDispatchWhatsAppUrl,
  formatBookingReference,
  type AcType,
  type Booking,
  type Service,
  type Urgency,
} from "@/lib/booking";

const inputClass =
  "mt-2 h-12 w-full rounded-xl border bg-card px-3.5 text-sm font-medium text-foreground outline-hidden transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:ring-3 focus:ring-primary/10 disabled:opacity-60";

type BookingField = "fullName" | "phone" | "area" | "acType" | "serviceName" | "urgency" | "notes";
type BookingErrors = Partial<Record<BookingField, string>>;

interface BookingFormProps {
  services: Service[];
  selectedService: string;
  onServiceChange: (serviceName: string) => void;
}

export function BookingForm({ services, selectedService, onServiceChange }: BookingFormProps) {
  const saveBooking = useServerFn(createBooking);
  const [confirmation, setConfirmation] = useState<Booking | null>(null);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    area: "",
    acType: "Split" as AcType,
    urgency: "Emergency - ASAP" as Urgency,
    notes: "",
    trap: "",
  });

  const mutation = useMutation({
    mutationFn: saveBooking,
    onSuccess: (booking) => {
      setConfirmation(booking);
      setErrors({});
      toast.success("Booking saved successfully", {
        description: `Your reference is ${formatBookingReference(booking.id)}.`,
      });
    },
    onError: (error) => {
      toast.error("Booking not saved", {
        description: error instanceof Error ? error.message : "Please try again or call us directly.",
      });
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = { ...form, serviceName: selectedService };
    const result = bookingInputSchema.safeParse(input);

    if (!result.success) {
      const nextErrors: BookingErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string") nextErrors[field as BookingField] = issue.message;
      }
      setErrors(nextErrors);
      toast.error("Please check the highlighted booking details.");
      return;
    }

    mutation.mutate({ data: result.data });
  }

  if (confirmation) {
    return (
      <div className="rounded-3xl border bg-card p-6 soft-shadow sm:p-8" role="status" aria-live="polite">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-success/10 text-success">
          <CheckCircle2 className="size-8" aria-hidden="true" />
        </div>
        <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.16em] text-success">Booking confirmed</p>
        <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Thank you, {confirmation.customer_name}.
        </h3>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Your request is saved in our dispatch list. Send the details on WhatsApp for faster technician coordination.
        </p>

        <div className="mt-6 rounded-2xl border bg-muted/60 p-4">
          <p className="text-xs font-semibold text-muted-foreground">Booking Reference ID</p>
          <p className="mt-1 font-display text-xl font-bold tracking-wide text-foreground">
            {formatBookingReference(confirmation.id)}
          </p>
          <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            <p><span className="text-muted-foreground">Service:</span> <span className="font-semibold">{confirmation.service_name}</span></p>
            <p><span className="text-muted-foreground">Slot:</span> <span className="font-semibold">{confirmation.urgency}</span></p>
          </div>
        </div>

        <a
          href={buildDispatchWhatsAppUrl(confirmation)}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-whatsapp px-5 py-3 text-center text-sm font-extrabold text-whatsapp-foreground transition-colors hover:bg-whatsapp/90"
        >
          <MessageCircle className="size-5 shrink-0" aria-hidden="true" />
          Send Details on WhatsApp for Faster Dispatch
        </a>
        <button
          type="button"
          onClick={() => {
            setConfirmation(null);
            setForm((current) => ({ ...current, notes: "", trap: "" }));
          }}
          className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-xl border bg-card px-4 text-sm font-bold text-foreground hover:bg-muted"
        >
          Book another service
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border bg-card p-5 soft-shadow sm:p-7" noValidate>
      <div className="mb-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Quick booking</p>
        <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground">Tell us what your AC needs</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">No payment needed to request a technician.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="booking-name" className="text-sm font-bold text-foreground">Full Name</label>
          <input
            id="booking-name"
            name="fullName"
            autoComplete="name"
            value={form.fullName}
            onChange={(event) => setForm({ ...form, fullName: event.target.value })}
            className={inputClass}
            placeholder="Your full name"
            maxLength={80}
            required
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "booking-name-error" : undefined}
          />
          {errors.fullName && <p id="booking-name-error" className="mt-1.5 text-xs font-semibold text-destructive">{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="booking-phone" className="text-sm font-bold text-foreground">10-digit Mobile Number</label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 mt-1 text-sm font-semibold text-muted-foreground">+91</span>
            <input
              id="booking-phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value.replace(/\D/g, "").slice(0, 10) })}
              className={`${inputClass} pl-12`}
              placeholder="95607 60150"
              maxLength={10}
              required
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "booking-phone-error" : undefined}
            />
          </div>
          {errors.phone && <p id="booking-phone-error" className="mt-1.5 text-xs font-semibold text-destructive">{errors.phone}</p>}
        </div>

        <div>
          <label htmlFor="booking-area" className="text-sm font-bold text-foreground">Sector / Area in Gurugram</label>
          <input
            id="booking-area"
            name="area"
            autoComplete="address-level2"
            value={form.area}
            onChange={(event) => setForm({ ...form, area: event.target.value })}
            className={inputClass}
            placeholder="e.g. Palam Vihar, Sector 5"
            maxLength={120}
            required
            aria-invalid={Boolean(errors.area)}
            aria-describedby={errors.area ? "booking-area-error" : undefined}
          />
          {errors.area && <p id="booking-area-error" className="mt-1.5 text-xs font-semibold text-destructive">{errors.area}</p>}
        </div>

        <div>
          <label htmlFor="booking-ac-type" className="text-sm font-bold text-foreground">AC Type</label>
          <select
            id="booking-ac-type"
            name="acType"
            value={form.acType}
            onChange={(event) => setForm({ ...form, acType: event.target.value as AcType })}
            className={inputClass}
          >
            {AC_TYPES.map((type) => <option key={type} value={type}>{type} AC</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="booking-service" className="text-sm font-bold text-foreground">Service Needed</label>
          <select
            id="booking-service"
            name="serviceName"
            value={selectedService}
            onChange={(event) => onServiceChange(event.target.value)}
            className={inputClass}
            disabled={services.length === 0}
            required
          >
            {services.length === 0 && <option value="">Call us to book</option>}
            {services.map((service) => <option key={service.id} value={service.name}>{service.name}</option>)}
          </select>
          {errors.serviceName && <p className="mt-1.5 text-xs font-semibold text-destructive">{errors.serviceName}</p>}
        </div>

        <div>
          <label htmlFor="booking-urgency" className="text-sm font-bold text-foreground">Urgency / Preferred Slot</label>
          <select
            id="booking-urgency"
            name="urgency"
            value={form.urgency}
            onChange={(event) => setForm({ ...form, urgency: event.target.value as Urgency })}
            className={inputClass}
          >
            {URGENCY_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="booking-notes" className="text-sm font-bold text-foreground">Optional Notes</label>
        <textarea
          id="booking-notes"
          name="notes"
          value={form.notes}
          onChange={(event) => setForm({ ...form, notes: event.target.value.slice(0, 500) })}
          className="mt-2 min-h-24 w-full resize-y rounded-xl border bg-card p-3.5 text-sm font-medium outline-hidden placeholder:text-muted-foreground/70 focus:border-primary focus:ring-3 focus:ring-primary/10"
          placeholder="Tell us about the issue, floor, or access details"
          maxLength={500}
          aria-describedby={errors.notes ? "booking-notes-error" : undefined}
        />
        <div className="mt-1 flex justify-between gap-3">
          {errors.notes ? <p id="booking-notes-error" className="text-xs font-semibold text-destructive">{errors.notes}</p> : <span />}
          <span className="text-[11px] text-muted-foreground">{form.notes.length}/500</span>
        </div>
      </div>

      <div className="absolute -left-[10000px] top-auto size-px overflow-hidden" aria-hidden="true">
        <label htmlFor="booking-company">Leave this field empty</label>
        <input
          id="booking-company"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          value={form.trap}
          onChange={(event) => setForm({ ...form, trap: event.target.value })}
        />
      </div>

      <button
        type="submit"
        disabled={mutation.isPending || services.length === 0}
        className="mt-4 inline-flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-60"
      >
        {mutation.isPending ? (
          <><LoaderCircle className="size-5 animate-spin" aria-hidden="true" /> Saving your booking…</>
        ) : (
          <><Send className="size-4" aria-hidden="true" /> Book a Technician Now</>
        )}
      </button>

      <div className="mt-4 flex items-start justify-center gap-2 text-center text-xs leading-5 text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
        Your details are used only to arrange your service request.
      </div>

      <div className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
        Prefer to talk?
        <a href={BUSINESS_PHONE_TEL} className="inline-flex items-center gap-1.5 font-extrabold text-primary">
          <Phone className="size-4" aria-hidden="true" /> Call 095607 60150
        </a>
      </div>
    </form>
  );
}

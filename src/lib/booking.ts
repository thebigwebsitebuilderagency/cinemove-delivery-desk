import { z } from "zod";

import type { Tables } from "@/integrations/supabase/types";

export const BUSINESS_PHONE_DISPLAY = "+91 95607 60150";
export const BUSINESS_PHONE_TEL = "tel:+919560760150";
export const BUSINESS_WHATSAPP = "https://wa.me/919560760150";
export const GOOGLE_MAPS_URL = "https://maps.google.com/maps?cid=1843419929688866190";

export const SERVICE_CATEGORIES = [
  "Repair & Diagnosis",
  "Cleaning & Maintenance",
  "Installation",
  "Commercial / AMC",
] as const;

export const SERVICE_FILTERS = ["All", ...SERVICE_CATEGORIES] as const;
export const AC_TYPES = ["Split", "Window", "Cassette", "Central"] as const;
export const URGENCY_OPTIONS = [
  "Emergency - ASAP",
  "Today Morning",
  "Today Evening",
  "Tomorrow",
] as const;
export const BOOKING_STATUSES = ["New", "In Progress", "Completed", "Cancelled"] as const;

export type Service = Tables<"services">;
export type Booking = Tables<"bookings">;
export type AcType = (typeof AC_TYPES)[number];
export type Urgency = (typeof URGENCY_OPTIONS)[number];
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const bookingInputSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(80, "Name must be less than 80 characters."),
  phone: z.string().trim().regex(/^[0-9]{10}$/, "Enter a valid 10-digit mobile number."),
  area: z
    .string()
    .trim()
    .min(2, "Please enter your sector or area.")
    .max(120, "Area must be less than 120 characters."),
  acType: z.enum(AC_TYPES),
  serviceName: z.string().trim().min(2).max(160),
  urgency: z.enum(URGENCY_OPTIONS),
  notes: z.string().trim().max(500, "Notes must be less than 500 characters.").default(""),
  trap: z.string().max(200).default(""),
});

export type BookingInput = z.infer<typeof bookingInputSchema>;

export const serviceDetailsSchema = z.object({
  name: z.string().trim().min(2, "Enter a service name.").max(160),
  category: z.enum(SERVICE_CATEGORIES),
  priceLabel: z.string().trim().min(1, "Enter a price or quote label.").max(80),
  description: z.string().trim().min(10, "Add a short service description.").max(400),
  isActive: z.boolean(),
});

export const updateServiceInputSchema = serviceDetailsSchema.extend({
  id: z.string().uuid(),
  sortOrder: z.number().int().min(0).max(100000),
});

export const updateBookingStatusInputSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(BOOKING_STATUSES),
});

export const adminPinSchema = z.object({
  pin: z.string().regex(/^[0-9]{4}$/, "Enter the 4-digit owner PIN."),
});

export function formatBookingReference(id: string) {
  return `OM-${id.replaceAll("-", "").slice(0, 8).toUpperCase()}`;
}

export function buildDispatchWhatsAppUrl(
  booking: Pick<
    Booking,
    "id" | "customer_name" | "phone" | "area" | "ac_type" | "service_name" | "urgency"
  >,
) {
  const message = [
    "Hello Om AC Repair & Service, I have just booked a technician.",
    `Booking Reference: ${formatBookingReference(booking.id)}`,
    `Name: ${booking.customer_name}`,
    `Mobile: ${booking.phone}`,
    `Area: ${booking.area}`,
    `AC Type: ${booking.ac_type}`,
    `Service: ${booking.service_name}`,
    `Urgency / Slot: ${booking.urgency}`,
    "Please confirm the technician dispatch.",
  ].join("\n");

  return `${BUSINESS_WHATSAPP}?text=${encodeURIComponent(message)}`;
}

export const GENERAL_WHATSAPP_URL = `${BUSINESS_WHATSAPP}?text=${encodeURIComponent(
  "Hello Om AC Repair & Service, I need AC service in Gurugram. Please help me book a technician.",
)}`;

export function buildCustomerWhatsAppUrl(booking: Pick<Booking, "customer_name" | "phone" | "service_name" | "id">) {
  const message = `Hello ${booking.customer_name}, this is Om AC Repair & Service regarding your ${booking.service_name} booking (${formatBookingReference(booking.id)}).`;
  return `https://wa.me/91${booking.phone}?text=${encodeURIComponent(message)}`;
}

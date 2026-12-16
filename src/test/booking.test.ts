import { describe, expect, it } from "vitest";

import {
  bookingInputSchema,
  buildCustomerWhatsAppUrl,
  buildDispatchWhatsAppUrl,
  formatBookingReference,
  updateBookingStatusInputSchema,
  type Booking,
} from "@/lib/booking";

const validBooking = {
  fullName: "Test Customer",
  phone: "9876543210",
  area: "Palam Vihar",
  acType: "Split",
  serviceName: "Jet Pump Deep Cleaning Service",
  urgency: "Today Evening",
  notes: "Please call before arrival",
  trap: "",
} as const;

const savedBooking: Booking = {
  id: "123e4567-e89b-42d3-a456-426614174000",
  customer_name: "Test Customer",
  phone: "9876543210",
  area: "Palam Vihar",
  ac_type: "Split",
  service_name: "Jet Pump Deep Cleaning Service",
  urgency: "Today Evening",
  notes: null,
  status: "New",
  created_at: "2026-12-16T07:00:00.000Z",
};

describe("booking rules", () => {
  it("accepts a complete booking with a 10-digit Indian mobile number", () => {
    expect(bookingInputSchema.safeParse(validBooking).success).toBe(true);
  });

  it("rejects mobile numbers that are not exactly 10 digits", () => {
    expect(bookingInputSchema.safeParse({ ...validBooking, phone: "98765" }).success).toBe(false);
    expect(bookingInputSchema.safeParse({ ...validBooking, phone: "98765432101" }).success).toBe(false);
  });

  it("rejects a missing customer name", () => {
    expect(bookingInputSchema.safeParse({ ...validBooking, fullName: "" }).success).toBe(false);
  });

  it("allows only the four owner lead statuses", () => {
    expect(updateBookingStatusInputSchema.safeParse({ id: savedBooking.id, status: "In Progress" }).success).toBe(true);
    expect(updateBookingStatusInputSchema.safeParse({ id: savedBooking.id, status: "Done" }).success).toBe(false);
  });

  it("creates a readable booking reference from the saved id", () => {
    expect(formatBookingReference(savedBooking.id)).toBe("OM-123E4567");
  });

  it("prefills dispatch WhatsApp with every dispatch detail", () => {
    const url = buildDispatchWhatsAppUrl(savedBooking);
    const message = decodeURIComponent(url.split("?text=")[1] ?? "");
    expect(message).toContain("OM-123E4567");
    expect(message).toContain("Test Customer");
    expect(message).toContain("9876543210");
    expect(message).toContain("Palam Vihar");
    expect(message).toContain("Split");
    expect(message).toContain("Jet Pump Deep Cleaning Service");
    expect(message).toContain("Today Evening");
  });

  it("uses the customer's own number for owner WhatsApp follow-up", () => {
    expect(buildCustomerWhatsAppUrl(savedBooking)).toContain("https://wa.me/919876543210?text=");
  });
});

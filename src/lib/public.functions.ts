import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

import { bookingInputSchema, formatBookingReference, type Booking, type Service } from "./booking";
import type { Database } from "@/integrations/supabase/types";

export const getPublicServices = createServerFn({ method: "GET" }).handler(async (): Promise<Service[]> => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("The service catalogue is temporarily unavailable.");

  const supabasePublic = createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });

  const { data, error } = await supabasePublic
    .from("services")
    .select("id,name,category,price_label,description,is_active,sort_order")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw new Error("Services could not be loaded. Please call us for immediate help.");
  return data ?? [];
});

export const createBooking = createServerFn({ method: "POST" })
  .inputValidator((input) => bookingInputSchema.parse(input))
  .handler(async ({ data }): Promise<Booking> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: service, error: serviceError } = await supabaseAdmin
      .from("services")
      .select("name")
      .eq("name", data.serviceName)
      .eq("is_active", true)
      .maybeSingle();

    if (serviceError) throw new Error("We could not confirm that service. Please try again.");
    if (!service) throw new Error("This service is no longer available. Please choose another service.");

    const { data: booking, error } = await supabaseAdmin
      .from("bookings")
      .insert({
        customer_name: data.fullName,
        phone: data.phone,
        area: data.area,
        ac_type: data.acType,
        service_name: data.serviceName,
        urgency: data.urgency,
        notes: data.notes || null,
        status: "New",
      })
      .select(
        "id,customer_name,phone,area,ac_type,service_name,urgency,notes,status,created_at",
      )
      .single();

    if (error || !booking) throw new Error("Your booking could not be saved. Please call or WhatsApp us instead.");

    if (!data.trap) {
      const { notifyOwner } = await import("@lovable.dev/email-js");
      await notifyOwner(
        {
          subject: `New AC booking ${formatBookingReference(booking.id)}`,
          text: [
            "A new booking has arrived in the Om AC Repair & Service owner portal.",
            `Reference: ${formatBookingReference(booking.id)}`,
            `Name: ${booking.customer_name}`,
            `Mobile: ${booking.phone}`,
            `Area: ${booking.area}`,
            `AC Type: ${booking.ac_type}`,
            `Service: ${booking.service_name}`,
            `Urgency / Slot: ${booking.urgency}`,
            `Notes: ${booking.notes || "None"}`,
          ].join("\n"),
        },
        {
          apiKey: process.env["LOVABLE_API_KEY"],
          idempotencyKey: `booking-${booking.id}`,
        },
      );
    }

    return booking;
  });

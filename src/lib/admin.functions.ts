import { createServerFn } from "@tanstack/react-start";

import {
  adminPinSchema,
  serviceDetailsSchema,
  updateBookingStatusInputSchema,
  updateServiceInputSchema,
  type Booking,
  type Service,
} from "./booking";
import {
  assertAdminAuthenticated,
  createAdminSession,
  destroyAdminSession,
  isAdminAuthenticated,
} from "./admin.server";

export const getAdminSession = createServerFn({ method: "GET" }).handler(async () => ({
  authenticated: await isAdminAuthenticated(),
}));

export const loginAdmin = createServerFn({ method: "POST" })
  .inputValidator((input) => adminPinSchema.parse(input))
  .handler(async ({ data }) => {
    const configuredPin = process.env["ADMIN_PIN"] || "2026";
    if (data.pin !== configuredPin) return { success: false };
    await createAdminSession();
    return { success: true };
  });

export const logoutAdmin = createServerFn({ method: "POST" }).handler(async () => {
  await destroyAdminSession();
  return { success: true };
});

export const getAdminDashboard = createServerFn({ method: "GET" }).handler(async () => {
  await assertAdminAuthenticated();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const indiaOffsetMs = 5.5 * 60 * 60 * 1000;
  const indiaNow = new Date(Date.now() + indiaOffsetMs);
  const todayStart = new Date(
    Date.UTC(indiaNow.getUTCFullYear(), indiaNow.getUTCMonth(), indiaNow.getUTCDate()) -
      indiaOffsetMs,
  ).toISOString();

  const [bookingsResult, todayResult, newResult, progressResult, completedResult] =
    await Promise.all([
      supabaseAdmin
        .from("bookings")
        .select("id,customer_name,phone,area,ac_type,service_name,urgency,notes,status,created_at")
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(100),
      supabaseAdmin
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .gte("created_at", todayStart),
      supabaseAdmin
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .eq("status", "New"),
      supabaseAdmin
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .eq("status", "In Progress"),
      supabaseAdmin
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .eq("status", "Completed"),
    ]);

  if (bookingsResult.error) throw new Error("Leads could not be loaded. Please try again.");
  for (const result of [todayResult, newResult, progressResult, completedResult]) {
    if (result.error) throw new Error("Lead totals could not be loaded. Please try again.");
  }

  return {
    bookings: (bookingsResult.data ?? []) as Booking[],
    counts: {
      today: todayResult.count ?? 0,
      pending: newResult.count ?? 0,
      inProgress: progressResult.count ?? 0,
      completed: completedResult.count ?? 0,
    },
  };
});

export const getAdminServices = createServerFn({ method: "GET" }).handler(async (): Promise<Service[]> => {
  await assertAdminAuthenticated();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("services")
    .select("id,name,category,price_label,description,is_active,sort_order")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw new Error("Services could not be loaded. Please try again.");
  return data ?? [];
});

export const updateBookingStatus = createServerFn({ method: "POST" })
  .inputValidator((input) => updateBookingStatusInputSchema.parse(input))
  .handler(async ({ data }) => {
    await assertAdminAuthenticated();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("bookings")
      .update({ status: data.status })
      .eq("id", data.id);

    if (error) throw new Error("The lead status could not be updated.");
    return { success: true };
  });

export const updateService = createServerFn({ method: "POST" })
  .inputValidator((input) => updateServiceInputSchema.parse(input))
  .handler(async ({ data }) => {
    await assertAdminAuthenticated();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("services")
      .update({
        name: data.name,
        category: data.category,
        price_label: data.priceLabel,
        description: data.description,
        is_active: data.isActive,
        sort_order: data.sortOrder,
      })
      .eq("id", data.id);

    if (error) throw new Error("The service could not be saved. Check that its name is unique.");
    return { success: true };
  });

export const createService = createServerFn({ method: "POST" })
  .inputValidator((input) => serviceDetailsSchema.parse(input))
  .handler(async ({ data }) => {
    await assertAdminAuthenticated();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: lastService, error: orderError } = await supabaseAdmin
      .from("services")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (orderError) throw new Error("The new service could not be added. Please try again.");

    const { error } = await supabaseAdmin.from("services").insert({
      name: data.name,
      category: data.category,
      price_label: data.priceLabel,
      description: data.description,
      is_active: data.isActive,
      sort_order: (lastService?.sort_order ?? 0) + 10,
    });

    if (error) throw new Error("The new service could not be added. Check that its name is unique.");
    return { success: true };
  });

import { useState, type FormEvent } from "react";
import {
  createFileRoute,
  Link,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ArrowLeft, LoaderCircle, LockKeyhole, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { AdminDashboard } from "@/components/admin-dashboard";
import { getAdminSession, loginAdmin } from "@/lib/admin.functions";
import { adminPinSchema } from "@/lib/booking";
import { adminDashboardQueryOptions, adminServicesQueryOptions } from "@/lib/queries";

export const Route = createFileRoute("/admin")({
  validateSearch: z.object({
    tab: z.string().default("leads").catch("leads"),
    status: z.string().default("All").catch("All"),
  }),
  beforeLoad: async () => {
    const session = await getAdminSession();
    return { adminAuthenticated: session.authenticated };
  },
  loader: async ({ context }) => {
    if (!context.adminAuthenticated) return;
    await Promise.all([
      context.queryClient.ensureQueryData(adminDashboardQueryOptions()),
      context.queryClient.ensureQueryData(adminServicesQueryOptions()),
    ]);
  },
  pendingComponent: AdminPending,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  head: () => ({
    meta: [
      { title: "Owner Portal | Om AC Repair & Service" },
      { name: "description", content: "Secure lead and service-price management for Om AC Repair & Service." },
      { property: "og:title", content: "Om AC Owner Portal" },
      { property: "og:description", content: "Private business management portal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { adminAuthenticated } = Route.useRouteContext();
  return adminAuthenticated ? <AdminDashboard /> : <AdminLogin />;
}

function AdminLogin() {
  const router = useRouter();
  const login = useServerFn(loginAdmin);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: async (result) => {
      if (!result.success) {
        setError("That PIN is incorrect. Please try again.");
        setPin("");
        return;
      }
      setError("");
      await router.invalidate({ sync: true });
      toast.success("Welcome to your owner portal.");
    },
    onError: () => setError("Owner sign-in is temporarily unavailable. Please try again."),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = adminPinSchema.safeParse({ pin });
    if (!result.success) {
      setError("Enter the 4-digit owner PIN.");
      return;
    }
    setError("");
    mutation.mutate({ data: result.data });
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10">
      <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative w-full max-w-md">
        <Link to="/" className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" /> Back to website</Link>
        <div className="rounded-3xl border bg-card p-6 soft-shadow sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <img src="/favicon.svg" alt="" width={52} height={52} className="size-13" />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wide text-primary"><ShieldCheck className="size-3.5" /> Owner only</span>
          </div>
          <h1 className="mt-6 font-display text-2xl font-bold tracking-tight sm:text-3xl">Owner Portal</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Enter your 4-digit PIN to manage bookings, lead statuses and service pricing.</p>

          <form onSubmit={submit} className="mt-7" noValidate>
            <label htmlFor="owner-pin" className="text-sm font-extrabold">4-digit Owner PIN</label>
            <div className="relative mt-2">
              <LockKeyhole className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                id="owner-pin"
                type="password"
                inputMode="numeric"
                autoComplete="current-password"
                value={pin}
                onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))}
                className="h-14 w-full rounded-xl border bg-card pl-12 pr-4 font-display text-xl font-bold tracking-[0.5em] outline-hidden focus:border-primary focus:ring-3 focus:ring-primary/10"
                placeholder="••••"
                maxLength={4}
                autoFocus
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "owner-pin-error" : "owner-pin-hint"}
              />
            </div>
            {error ? <p id="owner-pin-error" className="mt-2 text-xs font-semibold text-destructive" role="alert">{error}</p> : <p id="owner-pin-hint" className="mt-2 text-xs text-muted-foreground">Enter the private PIN provided to the shop owner.</p>}
            <button type="submit" disabled={mutation.isPending || pin.length !== 4} className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-extrabold text-primary-foreground disabled:opacity-60">
              {mutation.isPending && <LoaderCircle className="size-4 animate-spin" />} {mutation.isPending ? "Checking PIN…" : "Open Owner Dashboard"}
            </button>
          </form>
        </div>
        <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">For your security, keep this PIN private and sign out on shared devices.</p>
      </div>
    </main>
  );
}

function AdminPending() {
  return <div className="flex min-h-screen items-center justify-center bg-background" role="status"><LoaderCircle className="size-7 animate-spin text-primary" /><span className="ml-3 text-sm font-semibold text-muted-foreground">Loading owner portal…</span></div>;
}

function AdminError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return <div className="flex min-h-screen items-center justify-center bg-background px-4"><div className="max-w-md text-center"><h1 className="font-display text-2xl font-bold">The owner portal couldn’t load</h1><p className="mt-3 text-sm text-muted-foreground">Your session may have expired. Try again to return to the PIN screen.</p><button type="button" onClick={() => { router.invalidate(); reset(); }} className="mt-6 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground">Try again</button></div></div>;
}

function AdminNotFound() {
  return <div className="flex min-h-screen items-center justify-center"><p className="text-sm text-muted-foreground">Owner page not found.</p><Link to="/admin" className="ml-3 font-bold text-primary">Owner login</Link></div>;
}

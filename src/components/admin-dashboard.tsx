import { useState, type FormEvent } from "react";
import {
  Link,
  useNavigate,
  useRouter,
  useSearch,
} from "@tanstack/react-router";
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleDot,
  Clock3,
  LoaderCircle,
  LogOut,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Save,
  Settings2,
  ShieldCheck,
  UserRound,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import {
  createService,
  getAdminDashboard,
  getAdminServices,
  logoutAdmin,
  updateBookingStatus,
  updateService,
} from "@/lib/admin.functions";
import {
  BOOKING_STATUSES,
  SERVICE_CATEGORIES,
  buildCustomerWhatsAppUrl,
  formatBookingReference,
  serviceDetailsSchema,
  type BookingStatus,
  type Service,
  type ServiceCategory,
} from "@/lib/booking";

const leadFilters = ["All", "New", "In Progress", "Completed"] as const;

type ServiceSaveInput = {
  id: string;
  name: string;
  category: ServiceCategory;
  priceLabel: string;
  description: string;
  isActive: boolean;
  sortOrder: number;
};

type NewServiceInput = Omit<ServiceSaveInput, "id" | "sortOrder">;

export function AdminDashboard() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const navigate = useNavigate({ from: "/admin" });
  const search = useSearch({ from: "/admin" });
  const fetchDashboard = useServerFn(getAdminDashboard);
  const fetchServices = useServerFn(getAdminServices);
  const signOut = useServerFn(logoutAdmin);
  const changeStatus = useServerFn(updateBookingStatus);
  const saveService = useServerFn(updateService);
  const addService = useServerFn(createService);
  const [showAddService, setShowAddService] = useState(false);

  const { data: dashboard } = useSuspenseQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () => fetchDashboard(),
  });
  const { data: services } = useSuspenseQuery({
    queryKey: ["admin", "services"],
    queryFn: () => fetchServices(),
  });

  const activeTab = search.tab === "services" ? "services" : "leads";
  const activeStatus = leadFilters.includes(search.status as (typeof leadFilters)[number])
    ? search.status
    : "All";
  const filteredBookings =
    activeStatus === "All"
      ? dashboard.bookings
      : dashboard.bookings.filter((booking) => booking.status === activeStatus);

  const logoutMutation = useMutation({
    mutationFn: () => signOut(),
    onSuccess: async () => {
      queryClient.clear();
      await router.invalidate({ sync: true });
      toast.success("Signed out of the owner portal.");
    },
  });

  const statusMutation = useMutation({
    mutationFn: (variables: { data: { id: string; status: BookingStatus } }) => changeStatus(variables),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast.success("Lead status updated.");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Status update failed.");
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    },
  });

  const updateServiceMutation = useMutation({
    mutationFn: (variables: { data: ServiceSaveInput }) => saveService(variables),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "services"] }),
        queryClient.invalidateQueries({ queryKey: ["public-services"] }),
      ]);
      toast.success("Service saved. The website rate card is up to date.");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Service update failed."),
  });

  const createServiceMutation = useMutation({
    mutationFn: (variables: { data: NewServiceInput }) => addService(variables),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "services"] }),
        queryClient.invalidateQueries({ queryKey: ["public-services"] }),
      ]);
      setShowAddService(false);
      toast.success("New service added to your catalogue.");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Could not add service."),
  });

  const kpis = [
    { label: "Leads Today", value: dashboard.counts.today, icon: CalendarDays },
    { label: "Pending (New)", value: dashboard.counts.pending, icon: CircleDot },
    { label: "In Progress", value: dashboard.counts.inProgress, icon: Clock3 },
    { label: "Completed", value: dashboard.counts.completed, icon: CheckCircle2 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-navy text-primary-foreground">
        <div className="section-shell flex min-h-20 items-center justify-between gap-4 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <img src="/favicon.svg" alt="" width={42} height={42} className="size-10 shrink-0" />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold sm:text-base">Om AC Owner Portal</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[10px] font-semibold text-primary-foreground/55"><ShieldCheck className="size-3" /> Secure owner session</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link to="/" className="hidden h-10 items-center gap-2 rounded-xl border border-primary-foreground/15 px-3 text-xs font-bold text-primary-foreground/75 hover:bg-primary-foreground/5 sm:inline-flex"><ArrowLeft className="size-4" /> View website</Link>
            <button
              type="button"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-primary-foreground/15 px-3 text-xs font-bold text-primary-foreground/75 hover:bg-primary-foreground/5 disabled:opacity-60"
            >
              {logoutMutation.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <LogOut className="size-4" />}
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="section-shell py-6 sm:py-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Business overview</p>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">Good to see you, owner.</h1>
            <p className="mt-2 text-sm text-muted-foreground">Manage new leads and your live service prices.</p>
          </div>
          <p className="text-xs font-semibold text-muted-foreground">Times shown in India Standard Time</p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kpis.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-2xl border bg-card p-4 card-shadow sm:p-5">
                <div className="flex items-center justify-between gap-3"><p className="text-xs font-bold text-muted-foreground">{item.label}</p><Icon className="size-4 shrink-0 text-primary" /></div>
                <p className="mt-3 font-display text-3xl font-extrabold tracking-tight">{item.value}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-7 inline-flex rounded-xl border bg-card p-1" role="tablist" aria-label="Owner portal sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "leads"}
            onClick={() => navigate({ to: ".", search: (previous) => ({ ...previous, tab: "leads" }) })}
            className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-extrabold ${activeTab === "leads" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
          >
            <UserRound className="size-4" /> Leads <span className="rounded-full bg-card/15 px-1.5 text-[10px]">{dashboard.bookings.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "services"}
            onClick={() => navigate({ to: ".", search: (previous) => ({ ...previous, tab: "services" }) })}
            className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-extrabold ${activeTab === "services" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
          >
            <Settings2 className="size-4" /> Services & Pricing
          </button>
        </div>

        {activeTab === "leads" ? (
          <section className="mt-6" aria-label="Customer leads">
            <div className="flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Filter leads by status">
              {leadFilters.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => navigate({ to: ".", search: (previous) => ({ ...previous, status }) })}
                  aria-pressed={activeStatus === status}
                  className={`min-h-9 shrink-0 rounded-full border px-4 text-xs font-extrabold ${activeStatus === status ? "border-primary bg-secondary text-primary" : "bg-card text-muted-foreground"}`}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-4">
              {filteredBookings.map((booking) => (
                <article key={booking.id} className="rounded-2xl border bg-card p-4 card-shadow sm:p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-lg font-bold tracking-tight">{booking.customer_name}</h2>
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${statusBadgeClass(booking.status)}`}>{booking.status}</span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-muted-foreground">{formatBookingReference(booking.id)} • {formatLeadDate(booking.created_at)}</p>
                    </div>
                    <div className="flex gap-2">
                      <a href={`tel:+91${booking.phone}`} className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-3 text-xs font-extrabold text-primary-foreground sm:flex-none"><Phone className="size-4" /> Call Customer</a>
                      <a href={buildCustomerWhatsAppUrl(booking)} target="_blank" rel="noreferrer" className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-whatsapp px-3 text-xs font-extrabold text-whatsapp-foreground sm:flex-none"><MessageCircle className="size-4" /> WhatsApp Customer</a>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 rounded-xl bg-muted/55 p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div><p className="text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground">Mobile</p><a href={`tel:+91${booking.phone}`} className="mt-1 block font-extrabold text-primary">+91 {booking.phone}</a></div>
                    <div><p className="text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground">Area</p><p className="mt-1 flex items-start gap-1 font-semibold"><MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />{booking.area}</p></div>
                    <div><p className="text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground">AC Type</p><p className="mt-1 font-semibold">{booking.ac_type} AC</p></div>
                    <div><p className="text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground">Urgency / Slot</p><p className="mt-1 font-semibold">{booking.urgency}</p></div>
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
                    <div><p className="text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground">Service needed</p><p className="mt-1 flex items-start gap-2 text-sm font-bold"><Wrench className="mt-0.5 size-4 shrink-0 text-primary" />{booking.service_name}</p>{booking.notes && <p className="mt-2 text-xs leading-5 text-muted-foreground">Notes: {booking.notes}</p>}</div>
                    <div>
                      <label htmlFor={`status-${booking.id}`} className="text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground">Update status</label>
                      <select
                        id={`status-${booking.id}`}
                        value={booking.status}
                        disabled={statusMutation.isPending}
                        onChange={(event) => statusMutation.mutate({ data: { id: booking.id, status: event.target.value as BookingStatus } })}
                        className="mt-1 h-11 w-full rounded-xl border bg-card px-3 text-sm font-bold outline-hidden focus:border-primary md:w-44"
                      >
                        {BOOKING_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                      </select>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {filteredBookings.length === 0 && (
              <div className="mt-5 rounded-2xl border border-dashed bg-card p-10 text-center"><UserRound className="mx-auto size-8 text-muted-foreground/50" /><h2 className="mt-4 font-display text-lg font-bold">No leads in this view</h2><p className="mt-2 text-sm text-muted-foreground">New website bookings will appear here automatically.</p></div>
            )}
            {dashboard.bookings.length === 100 && <p className="mt-5 text-center text-xs text-muted-foreground">Showing the latest 100 leads. Lead totals above include all records.</p>}
          </section>
        ) : (
          <section className="mt-6" aria-label="Services and pricing editor">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div><h2 className="font-display text-xl font-bold">Live website catalogue</h2><p className="mt-1 text-sm text-muted-foreground">{services.filter((service) => service.is_active).length} of {services.length} services visible to customers.</p></div>
              <button type="button" onClick={() => setShowAddService(true)} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-extrabold text-primary-foreground"><Plus className="size-4" /> Add New Service</button>
            </div>

            {showAddService && (
              <AddServiceForm
                isPending={createServiceMutation.isPending}
                onCancel={() => setShowAddService(false)}
                onAdd={(input) => createServiceMutation.mutate({ data: input })}
              />
            )}

            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              {services.map((service) => (
                <ServiceEditor
                  key={`${service.id}-${service.price_label}-${service.name}-${service.description}-${service.is_active}`}
                  service={service}
                  isSaving={updateServiceMutation.isPending && updateServiceMutation.variables?.data.id === service.id}
                  onSave={(input) => updateServiceMutation.mutate({ data: input })}
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function ServiceEditor({ service, isSaving, onSave }: { service: Service; isSaving: boolean; onSave: (input: ServiceSaveInput) => void }) {
  const [form, setForm] = useState({
    name: service.name,
    category: service.category as ServiceCategory,
    priceLabel: service.price_label,
    description: service.description,
    isActive: service.is_active,
  });

  function save(nextForm = form) {
    const result = serviceDetailsSchema.safeParse(nextForm);
    if (!result.success) {
      toast.error(result.error.issues[0]?.message ?? "Please check the service details.");
      return;
    }
    onSave({ id: service.id, sortOrder: service.sort_order, ...result.data });
  }

  return (
    <article className="rounded-2xl border bg-card p-5 card-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0"><p className="text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground">{service.is_active ? "Visible on website" : "Hidden from website"}</p><p className="mt-1 truncate text-xs font-semibold text-muted-foreground">Service ID: {service.id.slice(0, 8)}</p></div>
        <button
          type="button"
          role="switch"
          aria-checked={form.isActive}
          aria-label={`${form.isActive ? "Hide" : "Show"} ${service.name}`}
          disabled={isSaving}
          onClick={() => save({ ...form, isActive: !form.isActive })}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${form.isActive ? "bg-success" : "bg-muted-foreground/30"}`}
        >
          <span className={`absolute top-1 size-5 rounded-full bg-card shadow-sm transition-transform ${form.isActive ? "translate-x-6" : "translate-x-1"}`} />
        </button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><label htmlFor={`name-${service.id}`} className="text-xs font-extrabold">Service name</label><input id={`name-${service.id}`} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} maxLength={160} className="mt-1.5 h-11 w-full rounded-xl border bg-card px-3 text-sm font-semibold outline-hidden focus:border-primary" /></div>
        <div><label htmlFor={`price-${service.id}`} className="text-xs font-extrabold">Starting price / label</label><input id={`price-${service.id}`} value={form.priceLabel} onChange={(event) => setForm({ ...form, priceLabel: event.target.value })} maxLength={80} className="mt-1.5 h-11 w-full rounded-xl border bg-card px-3 text-sm font-bold text-primary outline-hidden focus:border-primary" /></div>
        <div><label htmlFor={`category-${service.id}`} className="text-xs font-extrabold">Category</label><select id={`category-${service.id}`} value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as ServiceCategory })} className="mt-1.5 h-11 w-full rounded-xl border bg-card px-3 text-sm font-semibold outline-hidden focus:border-primary">{SERVICE_CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></div>
        <div className="sm:col-span-2"><label htmlFor={`description-${service.id}`} className="text-xs font-extrabold">Description</label><textarea id={`description-${service.id}`} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} maxLength={400} className="mt-1.5 min-h-24 w-full resize-y rounded-xl border bg-card p-3 text-sm leading-6 outline-hidden focus:border-primary" /></div>
      </div>
      <button type="button" disabled={isSaving} onClick={() => save()} className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-extrabold text-primary-foreground disabled:opacity-60">{isSaving ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />} {isSaving ? "Saving…" : "Save Service & Price"}</button>
    </article>
  );
}

function AddServiceForm({ isPending, onAdd, onCancel }: { isPending: boolean; onAdd: (input: NewServiceInput) => void; onCancel: () => void }) {
  const [form, setForm] = useState<NewServiceInput>({
    name: "",
    category: "Repair & Diagnosis",
    priceLabel: "₹",
    description: "",
    isActive: true,
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = serviceDetailsSchema.safeParse(form);
    if (!result.success) {
      toast.error(result.error.issues[0]?.message ?? "Please check the new service.");
      return;
    }
    onAdd(result.data);
  }

  return (
    <form onSubmit={submit} className="mt-5 rounded-2xl border border-primary/25 bg-secondary/35 p-5">
      <h3 className="font-display text-lg font-bold">Add a new service</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><label htmlFor="new-service-name" className="text-xs font-extrabold">Service name</label><input id="new-service-name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} maxLength={160} className="mt-1.5 h-11 w-full rounded-xl border bg-card px-3 text-sm outline-hidden focus:border-primary" placeholder="e.g. Outdoor Unit Cleaning" /></div>
        <div><label htmlFor="new-service-price" className="text-xs font-extrabold">Starting price / label</label><input id="new-service-price" required value={form.priceLabel} onChange={(event) => setForm({ ...form, priceLabel: event.target.value })} maxLength={80} className="mt-1.5 h-11 w-full rounded-xl border bg-card px-3 text-sm outline-hidden focus:border-primary" /></div>
        <div><label htmlFor="new-service-category" className="text-xs font-extrabold">Category</label><select id="new-service-category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as ServiceCategory })} className="mt-1.5 h-11 w-full rounded-xl border bg-card px-3 text-sm outline-hidden focus:border-primary">{SERVICE_CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></div>
        <div className="sm:col-span-2"><label htmlFor="new-service-description" className="text-xs font-extrabold">Description</label><textarea id="new-service-description" required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} maxLength={400} className="mt-1.5 min-h-24 w-full rounded-xl border bg-card p-3 text-sm outline-hidden focus:border-primary" placeholder="Briefly explain what this service covers" /></div>
      </div>
      <label className="mt-4 flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} className="size-4 accent-primary" /> Show on the website immediately</label>
      <div className="mt-5 flex gap-3"><button type="submit" disabled={isPending} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-extrabold text-primary-foreground disabled:opacity-60">{isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />} Add Service</button><button type="button" onClick={onCancel} className="h-11 rounded-xl border bg-card px-4 text-sm font-bold">Cancel</button></div>
    </form>
  );
}

function statusBadgeClass(status: string) {
  if (status === "New") return "bg-rating/15 text-foreground";
  if (status === "In Progress") return "bg-secondary text-primary";
  if (status === "Completed") return "bg-success/10 text-success";
  return "bg-muted text-muted-foreground";
}

function formatLeadDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

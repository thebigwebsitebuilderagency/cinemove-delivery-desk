CREATE TABLE public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  phone text NOT NULL,
  area text NOT NULL,
  ac_type text NOT NULL,
  service_name text NOT NULL,
  urgency text NOT NULL,
  notes text,
  status text NOT NULL DEFAULT 'New',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT bookings_status_check CHECK (status IN ('New', 'In Progress', 'Completed', 'Cancelled')),
  CONSTRAINT bookings_phone_check CHECK (phone ~ '^[0-9]{10}$')
);

GRANT ALL ON public.bookings TO service_role;

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE INDEX bookings_created_at_idx ON public.bookings (created_at DESC, id DESC);
CREATE INDEX bookings_status_created_at_idx ON public.bookings (status, created_at DESC, id DESC);

CREATE TABLE public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  category text NOT NULL,
  price_label text NOT NULL,
  description text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 100,
  CONSTRAINT services_category_check CHECK (category IN ('Repair & Diagnosis', 'Cleaning & Maintenance', 'Installation', 'Commercial / AMC'))
);

GRANT SELECT ON public.services TO anon;
GRANT ALL ON public.services TO service_role;

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Visitors can read active services" ON public.services
  FOR SELECT TO anon
  USING (is_active = true);

CREATE INDEX services_active_sort_order_idx ON public.services (is_active, sort_order, id);

INSERT INTO public.services (name, category, price_label, description, sort_order) VALUES
  ('No / Less Cooling Inspection & Fix', 'Repair & Diagnosis', '₹299 onwards', 'Inspection and diagnosis for weak or no cooling, followed by a clear repair estimate.', 10),
  ('AC Noise / Fan Motor Repair', 'Repair & Diagnosis', '₹499 onwards', 'Diagnosis of unusual noise, fan faults and motor problems for split and window AC units.', 20),
  ('Jet Pump Deep Cleaning Service', 'Cleaning & Maintenance', '₹599 onwards', 'High-pressure cleaning of dust and buildup to help restore airflow and cooling performance.', 30),
  ('Water Leakage & Drain Pipe Repair', 'Repair & Diagnosis', '₹699 onwards', 'Leak source inspection, drain blockage clearing and PVC drain line repair as required.', 40),
  ('AC Freezing / Ice Formation Fix', 'Repair & Diagnosis', '₹699 onwards', 'Diagnosis of ice formation, airflow restrictions and related cooling-system faults.', 50),
  ('Split / Window AC Installation & Uninstallation', 'Installation', '₹799 onwards', 'Neat installation, removal and reinstallation for split and window AC units.', 60),
  ('Anti-Rust Coil Coating Service', 'Cleaning & Maintenance', '₹999 onwards', 'Protective coil coating to help reduce corrosion in exposed air-conditioning components.', 70),
  ('AC Gas Refilling (R32 / R410A / R22)', 'Repair & Diagnosis', 'Quote on Inspection', 'Leak and pressure inspection before a gas-refilling quote for R32, R410A or R22 systems.', 80),
  ('Cassette & Central AC Service / AMC', 'Commercial / AMC', 'Custom Quote', 'Service and maintenance plans for cassette and central AC systems in commercial spaces.', 90);
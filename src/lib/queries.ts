import { queryOptions } from "@tanstack/react-query";

import { getAdminDashboard, getAdminServices } from "./admin.functions";
import { getPublicServices } from "./public.functions";

export const publicServicesQueryOptions = () =>
  queryOptions({
    queryKey: ["public-services"],
    queryFn: () => getPublicServices(),
    staleTime: 30_000,
  });

export const adminDashboardQueryOptions = () =>
  queryOptions({
    queryKey: ["admin", "dashboard"],
    queryFn: () => getAdminDashboard(),
    staleTime: 0,
  });

export const adminServicesQueryOptions = () =>
  queryOptions({
    queryKey: ["admin", "services"],
    queryFn: () => getAdminServices(),
    staleTime: 0,
  });

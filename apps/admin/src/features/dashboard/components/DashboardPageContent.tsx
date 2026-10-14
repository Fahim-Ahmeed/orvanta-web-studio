"use client";

import { useAdminAuth } from "../../auth/AdminAuthProvider";
import DashboardOverview from "./DashboardOverview";

export default function DashboardPageContent() {
  const { admin } = useAdminAuth();

  return <DashboardOverview adminEmail={admin.email} error="" />;
}

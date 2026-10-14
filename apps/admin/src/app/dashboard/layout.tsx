import type { ReactNode } from "react";

import { AdminAuthProvider } from "../../features/auth/AdminAuthProvider";
import AdminLayout from "../../components/layout/AdminLayout";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AdminAuthProvider>
      <AdminLayout>{children}</AdminLayout>
    </AdminAuthProvider>
  );
}

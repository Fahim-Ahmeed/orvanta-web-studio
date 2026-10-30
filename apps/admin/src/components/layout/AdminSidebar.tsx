"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  FolderKanban,
  BriefcaseBusiness,
  Wrench,
  Handshake,
  ChartNoAxesCombined,
  UserRoundSearch,
  Images,
  MessageSquareQuote,
  Workflow,
  Code2,
  FileText,
  Palette,
  BookOpen,
  CircleHelp,
  Search,
  type LucideIcon,
} from "lucide-react";

import { adminNavigation } from "./admin-navigation";

interface AdminSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const navigationIcons: Record<string, LucideIcon> = {
  Dashboard: LayoutDashboard,
  "About & Company Profile": Building2,
  Projects: FolderKanban,
  Experience: BriefcaseBusiness,
  Services: Wrench,
  "Clients & Partners": Handshake,
  "Company Statistics": ChartNoAxesCombined,
  Leads: UserRoundSearch,
  Media: Images,
  Testimonials: MessageSquareQuote,
  "Work Process": Workflow,
  Skills: Code2,
  Pages: FileText,
  "Design System": Palette,
  Blog: BookOpen,
  FAQs: CircleHelp,
  SEO: Search,
};

export default function AdminSidebar({
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center border-b border-slate-200 px-6">
          <Link
            href="/dashboard"
            onClick={onCloseMobile}
            className="text-2xl font-bold tracking-tight text-slate-900"
          >
            Orvanta<span className="text-indigo-600">.</span>
          </Link>
        </div>

        <nav
          aria-label="Main navigation"
          className="flex-1 space-y-7 overflow-y-auto px-4 py-6"
        >
          {adminNavigation.map((group) => (
            <section key={group.label}>
              <h2 className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {group.label}
              </h2>

              <ul className="space-y-1">
                {group.items.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

                  const Icon = navigationIcons[item.label] ?? FileText;

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onCloseMobile}
                        aria-current={isActive ? "page" : undefined}
                        title={item.description}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                          isActive
                            ? "bg-indigo-50 text-indigo-700"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <Icon
                          size={18}
                          strokeWidth={1.8}
                          className={`shrink-0 ${
                            isActive ? "text-indigo-600" : "text-slate-400"
                          }`}
                          aria-hidden="true"
                        />

                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </nav>

        <div className="border-t border-slate-200 px-6 py-4">
          <p className="text-xs text-slate-500">Orvanta Admin Workspace</p>
        </div>
      </aside>
    </>
  );
}

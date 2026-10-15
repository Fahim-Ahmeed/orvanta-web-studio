
export interface AdminNavigationItem {
  label: string;
  href: string;
  description: string;
}

export interface AdminNavigationGroup {
  label: string;
  items: AdminNavigationItem[];
}

export const adminNavigation: AdminNavigationGroup[] = [
  {
    label: "Workspace",
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        description: "Overview and workspace activity",
      },
    ],
  },
  {
    label: "Business",
    items: [
      {
  label: "About & Company Profile",
  href: "/dashboard/about",
  description: "Manage company profile, mission, vision, and values",
},
      {
        label: "Projects",
        href: "/dashboard/projects",
        description: "Manage client projects",
      },
      {
        label: "Experience",
        href: "/dashboard/experience",
        description: "Manage professional experience and employment history",
      },

      {
        label: "Services",
        href: "/dashboard/services",
        description: "Manage offered services",
      },
      {
        label: "Clients & Partners",
        href: "/dashboard/clients-partners",
        description: "Manage client relationships and partner logos",
      },
      {
        label: "Company Statistics",
        href: "/dashboard/statistics",
        description: "Manage company statistics and performance metrics",
      },
      {
        label: "Leads",
        href: "/dashboard/leads",
        description: "Manage inquiries and potential clients",
      },
    ],
  },
  {
    label: "Content",
    items: [
      {
        label: "Media",
        href: "/dashboard/media",
        description: "Manage uploaded media",
      },
      {
        label: "Testimonials",
        href: "/dashboard/testimonials",
        description: "Manage client testimonials, reviews, and ratings",
      },
       {
        label: "Work Process",
        href: "/dashboard/work-process",
        description: "Manage company work process steps and ordering",
      },
      {
        label: "Skills",
        href: "/dashboard/skills",
        description: "Manage skills, categories, and proficiency levels",
      },

      {
        label: "Pages",
        href: "/dashboard/pages",
        description: "Manage website pages",
      },
      {
        label: "Design System",
        href: "/dashboard/design-system",
        description: "Manage global typography, colors, spacing, and design settings",
      },
      {
        label: "Blog",
        href: "/dashboard/blog",
        description: "Manage articles and posts",
      },
      {
        label: "FAQs",
        href: "/dashboard/faqs",
        description: "Manage frequently asked questions and answers",
      },
      {
        label: "SEO",
        href: "/dashboard/seo",
        description: "Manage search optimization",
      },
    ],
  },
];

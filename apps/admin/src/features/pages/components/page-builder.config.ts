import type { PageSection } from "../api/pagesApi";

export interface SectionOption {
  type: PageSection["type"];
  label: string;
  variant: string;
  settings: Record<string, unknown>;
}

export const SECTION_OPTIONS: SectionOption[] = [
  {
    type: "hero",
    label: "Hero",
    variant: "split",
    settings: {
      eyebrow: "",
      heading: "Build Something Exceptional",
      description: "Introduce your business and what makes it different.",
      primaryCtaLabel: "Start a Project",
      primaryCtaHref: "/contact",
      secondaryCtaLabel: "View Our Work",
      secondaryCtaHref: "/projects",
      backgroundStyle: "dark",
      textAlignment: "left",
    },
  },
  {
    type: "highlights",
    label: "Highlights",
    variant: "cards",
    settings: {
      heading: "Why Choose Us",
      items: [],
    },
  },
  {
    type: "about",
    label: "About",
    variant: "split",
    settings: {
      heading: "About Us",
      description: "",
      mediaId: "",
      usePublishedAbout: false,
    },
  },
  {
    type: "services",
    label: "Services",
    variant: "grid",
    settings: {
      heading: "Our Services",
      description: "",
      serviceIds: [],
      columns: 3,
    },
  },
  {
    type: "skills",
    label: "Skills",
    variant: "grid",
    settings: {
      heading: "Our Expertise",
      skillIds: [],
    },
  },
  {
    type: "projects",
    label: "Projects",
    variant: "grid",
    settings: {
      heading: "Selected Work",
      projectIds: [],
      itemLimit: 6,
      columns: 3,
    },
  },
  {
    type: "process",
    label: "Process",
    variant: "steps",
    settings: {
      heading: "How We Work",
      stepIds: [],
    },
  },
  {
    type: "experience",
    label: "Experience",
    variant: "timeline",
    settings: {
      heading: "Our Experience",
      itemLimit: 6,
      experienceIds: [],
    },
  },
  {
    type: "testimonials",
    label: "Testimonials",
    variant: "grid",
    settings: {
      heading: "What Clients Say",
      itemLimit: 6,
      autoplay: false,
      testimonialIds: [],
    },
  },
  {
    type: "faq",
    label: "FAQ",
    variant: "accordion",
    settings: {
      heading: "Frequently Asked Questions",
      allowMultipleOpen: false,
      faqIds: [],
    },
  },
  {
    type: "statistics",
    label: "Statistics",
    variant: "grid",
    settings: {
      heading: "Our Impact",
      statisticIds: [],
      columns: 3,
    },
  },
  {
    type: "clients-partners",
    label: "Clients & Partners",
    variant: "logos",
    settings: {
      heading: "Our Clients & Partners",
      clientPartnerIds: [],
      columns: 4,
    },
  },
  {
    type: "contact",
    label: "Contact",
    variant: "split",
    settings: {
      heading: "Let's Talk About Your Project",
      description: "",
      formEnabled: true,
    },
  },
  {
    type: "cta",
    label: "Call to Action",
    variant: "banner",
    settings: {
      heading: "Ready to Get Started?",
      description: "",
      buttonLabel: "Contact Us",
      buttonHref: "/contact",
    },
  },
];

export const SECTION_VARIANTS: Record<
  PageSection["type"],
  string[]
> = {
  hero: ["split", "centered", "visual"],
  highlights: ["inline", "cards"],
  about: ["split", "editorial"],
  services: ["grid", "featured", "list"],
  skills: ["grid", "compact"],
  projects: ["grid", "featured", "masonry", "carousel"],
  process: ["steps", "timeline"],
  experience: ["timeline", "cards"],
  testimonials: ["grid", "carousel"],
  faq: ["accordion", "two-column"],
  statistics: ["grid", "inline"],
  "clients-partners": ["grid", "logos"],
  contact: ["split", "centered"],
  cta: ["banner", "split"],
};

export function formatLabel(value: string): string {
  return value
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/^./, (letter) => letter.toUpperCase());
}

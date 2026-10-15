
export const SECTION_TYPES = [
  "hero",
  "highlights",
  "about",
  "services",
  "skills",
  "projects",
  "process",
  "experience",
  "testimonials",
  "faq",
  "statistics",
  "clients-partners",
  "contact",
  "cta",
] as const;

export type SectionType = (typeof SECTION_TYPES)[number];

export const SECTION_VARIANTS = {
  hero: ["split", "centered", "visual"],
  highlights: ["inline", "cards"],
  about: ["split", "editorial"],
  services: ["grid", "featured", "list"],
  skills: ["grid", "compact"],
  projects: ["grid", "featured", "masonry"],
  process: ["steps", "timeline"],
  experience: ["timeline", "cards"],
  testimonials: ["grid", "carousel"],
  faq: ["accordion", "two-column"],
  statistics: ["grid", "inline"],
  "clients-partners": ["grid", "logos"],
  contact: ["split", "centered"],
  cta: ["banner", "split"],
} as const satisfies Record<SectionType, readonly string[]>;

export type SettingFieldType =
  | "string"
  | "boolean"
  | "number"
  | "string-array"
  | "enum";

export interface SettingFieldDefinition {
  type: SettingFieldType;
  required?: boolean;
  maxLength?: number;
  min?: number;
  max?: number;
  options?: readonly string[];
}

type SectionDefinition = {
  label: string;
  defaultVariant: string;
  variants: readonly string[];
  defaultSettings: Record<string, unknown>;
  settingsSchema: Record<string, SettingFieldDefinition>;
  animationPresets: readonly string[];
};

const commonAnimationPresets = [
  "none",
  "fade-up",
  "fade-in",
  "stagger",
] as const;

const textField = (
  maxLength: number,
  required = false,
): SettingFieldDefinition => ({
  type: "string",
  required,
  maxLength,
});

const booleanField: SettingFieldDefinition = {
  type: "boolean",
};

const enumField = (
  options: readonly string[],
): SettingFieldDefinition => ({
  type: "enum",
  options,
});

export const SECTION_REGISTRY = {
  hero: {
    label: "Hero",
    defaultVariant: "split",
    variants: SECTION_VARIANTS.hero,
    defaultSettings: {
      eyebrow: "",
      heading: "Build Something Exceptional",
      description: "",
      primaryCtaLabel: "Start a Project",
      primaryCtaHref: "/contact",
      secondaryCtaLabel: "View Our Work",
      secondaryCtaHref: "/projects",
      backgroundStyle: "dark",
      textAlignment: "left",
    },
    settingsSchema: {
      eyebrow: textField(100),
      heading: textField(180, true),
      description: textField(1500),
      primaryCtaLabel: textField(80),
      primaryCtaHref: textField(500),
      secondaryCtaLabel: textField(80),
      secondaryCtaHref: textField(500),
      mediaId: textField(100),
      backgroundStyle: enumField(["dark", "surface", "gradient"]),
      textAlignment: enumField(["left", "center"]),
    },
    animationPresets: [
      ...commonAnimationPresets,
      "float",
      "parallax-subtle",
    ],
  },

  highlights: {
    label: "Highlights",
    defaultVariant: "inline",
    variants: SECTION_VARIANTS.highlights,
    defaultSettings: {
      heading: "Why Choose Us",
      items: [],
    },
    settingsSchema: {
      heading: textField(180),
      items: {
        type: "string-array",
        max: 8,
      },
    },
    animationPresets: commonAnimationPresets,
  },

  about: {
    label: "About",
    defaultVariant: "split",
    variants: SECTION_VARIANTS.about,
    defaultSettings: {
      heading: "About Us",
      description: "",
      mediaId: "",
      usePublishedAbout: false,
    },
    settingsSchema: {
      heading: textField(180, true),
      description: textField(3000),
      mediaId: textField(100),
      usePublishedAbout: booleanField,
    },
    animationPresets: commonAnimationPresets,
  },

  services: {
    label: "Services",
    defaultVariant: "grid",
    variants: SECTION_VARIANTS.services,
    defaultSettings: {
      heading: "Our Services",
      description: "",
      serviceIds: [],
      columns: 3,
    },
    settingsSchema: {
      heading: textField(180),
      description: textField(1500),
      serviceIds: {
        type: "string-array",
        max: 30,
      },
      columns: {
        type: "number",
        min: 1,
        max: 4,
      },
    },
    animationPresets: commonAnimationPresets,
  },

  skills: {
    label: "Skills",
    defaultVariant: "grid",
    variants: SECTION_VARIANTS.skills,
    defaultSettings: {
      heading: "Our Expertise",
      skillIds: [],
    },
    settingsSchema: {
      heading: textField(180),
      skillIds: {
        type: "string-array",
        max: 50,
      },
    },
    animationPresets: commonAnimationPresets,
  },

  projects: {
    label: "Projects",
    defaultVariant: "featured",
    variants: SECTION_VARIANTS.projects,
    defaultSettings: {
      heading: "Selected Work",
      projectIds: [],
      itemLimit: 6,
      columns: 3,
    },
    settingsSchema: {
      heading: textField(180),
      projectIds: {
        type: "string-array",
        max: 50,
      },
      itemLimit: {
        type: "number",
        min: 1,
        max: 12,
      },
      columns: {
        type: "number",
        min: 1,
        max: 4,
      },
    },
    animationPresets: commonAnimationPresets,
  },

  process: {
    label: "Process",
    defaultVariant: "steps",
    variants: SECTION_VARIANTS.process,
    defaultSettings: {
      heading: "How We Work",
      stepIds: [],
    },
    settingsSchema: {
      heading: textField(180),
      stepIds: {
        type: "string-array",
        max: 20,
      },
    },
    animationPresets: commonAnimationPresets,
  },

  experience: {
    label: "Experience",
    defaultVariant: "timeline",
    variants: SECTION_VARIANTS.experience,
    defaultSettings: {
      heading: "Our Experience",
      itemLimit: 6,
      experienceIds: [],
    },
    settingsSchema: {
      heading: textField(180),
      itemLimit: {
        type: "number",
        min: 1,
        max: 20,
      },
      experienceIds: {
        type: "string-array",
        max: 50,
      },
    },
    animationPresets: commonAnimationPresets,
  },

  testimonials: {
    label: "Testimonials",
    defaultVariant: "grid",
    variants: SECTION_VARIANTS.testimonials,
    defaultSettings: {
      heading: "What Clients Say",
      itemLimit: 6,
      autoplay: false,
      testimonialIds: [],
    },
    settingsSchema: {
      heading: textField(180),
      itemLimit: {
        type: "number",
        min: 1,
        max: 12,
      },
      testimonialIds: {
        type: "string-array",
        max: 50,
      },
      autoplay: booleanField,
    },
    animationPresets: commonAnimationPresets,
  },

  faq: {
    label: "FAQ",
    defaultVariant: "accordion",
    variants: SECTION_VARIANTS.faq,
    defaultSettings: {
      heading: "Frequently Asked Questions",
      allowMultipleOpen: false,
      faqIds: [],
    },
    settingsSchema: {
      heading: textField(180),
      allowMultipleOpen: booleanField,
      faqIds: {
        type: "string-array",
        max: 50,
      },
    },
    animationPresets: commonAnimationPresets,
  },

  statistics: {
    label: "Statistics",
    defaultVariant: "grid",
    variants: SECTION_VARIANTS.statistics,
    defaultSettings: {
      heading: "Our Impact",
      statisticIds: [],
      columns: 3,
    },
    settingsSchema: {
      heading: textField(180),
      statisticIds: {
        type: "string-array",
        max: 30,
      },
      columns: {
        type: "number",
        min: 1,
        max: 4,
      },
    },
    animationPresets: commonAnimationPresets,
  },

  "clients-partners": {
    label: "Clients & Partners",
    defaultVariant: "logos",
    variants: SECTION_VARIANTS["clients-partners"],
    defaultSettings: {
      heading: "Our Clients & Partners",
      clientPartnerIds: [],
      columns: 4,
    },
    settingsSchema: {
      heading: textField(180),
      clientPartnerIds: {
        type: "string-array",
        max: 50,
      },
      columns: {
        type: "number",
        min: 1,
        max: 6,
      },
    },
    animationPresets: commonAnimationPresets,
  },

  contact: {
    label: "Contact",
    defaultVariant: "split",
    variants: SECTION_VARIANTS.contact,
    defaultSettings: {
      heading: "Let's Talk About Your Project",
      description: "",
      formEnabled: true,
    },
    settingsSchema: {
      heading: textField(180, true),
      description: textField(1500),
      formEnabled: booleanField,
    },
    animationPresets: commonAnimationPresets,
  },

  cta: {
    label: "Call to Action",
    defaultVariant: "banner",
    variants: SECTION_VARIANTS.cta,
    defaultSettings: {
      heading: "Ready to Get Started?",
      description: "",
      buttonLabel: "Contact Us",
      buttonHref: "/contact",
    },
    settingsSchema: {
      heading: textField(180, true),
      description: textField(1000),
      buttonLabel: textField(80),
      buttonHref: textField(500),
    },
    animationPresets: commonAnimationPresets,
  },
} satisfies Record<SectionType, SectionDefinition>;

export function isSectionType(
  value: unknown,
): value is SectionType {
  return (
    typeof value === "string" &&
    SECTION_TYPES.some((type) => type === value)
  );
}

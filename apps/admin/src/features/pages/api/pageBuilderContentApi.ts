
import { baseApi } from "@/lib/baseApi";

import type { PublicAboutResponse } from "@/features/about/types/about.types";
import type { ClientPartnersResponse } from "@/features/clients-partners/types/client-partner.types";
import type { ExperiencesResponse } from "@/features/experience/types/experience.types";
import type { FAQListResponse } from "@/features/faqs/types/faq.types";
import type { ProjectsResponse } from "@/features/projects/types/project.types";
import type { ServicesResponse } from "@/features/services/types/service.types";
import type { SkillsResponse } from "@/features/skills/types/skill.types";
import type { StatisticsListResponse } from "@/features/statistics/types/statistics.types";
import type { TestimonialsResponse } from "@/features/testimonials/types/testimonial.types";
import type { WorkProcessListResponse } from "@/features/work-process/types/work-process.types";

export const pageBuilderContentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBuilderAbout: builder.query<PublicAboutResponse, void>({
      query: () => "about/public",
    }),

    getBuilderProjects: builder.query<ProjectsResponse, void>({
      query: () => "projects/public?page=1&limit=100",
    }),

    getBuilderSkills: builder.query<SkillsResponse, void>({
      query: () => "skills/public?page=1&limit=100",
    }),

    getBuilderExperiences: builder.query<ExperiencesResponse, void>({
      query: () => "experiences/public?page=1&limit=100",
    }),

    getBuilderTestimonials: builder.query<TestimonialsResponse, void>({
      query: () => "testimonials/public?page=1&limit=100",
    }),

    getBuilderFAQs: builder.query<FAQListResponse, void>({
      query: () => "faqs/public?page=1&limit=100",
    }),

    getBuilderWorkProcesses: builder.query<WorkProcessListResponse, void>({
      query: () => "work-process/public?page=1&limit=100",
    }),

    getBuilderStatistics: builder.query<StatisticsListResponse, void>({
      query: () => "statistics/public?page=1&limit=100",
    }),

    getBuilderClientsPartners: builder.query<ClientPartnersResponse, void>({
      query: () => "clients-partners/public?page=1&limit=100",
    }),

    getBuilderServices: builder.query<ServicesResponse, void>({
      query: () => "services/public?page=1&limit=100",
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetBuilderAboutQuery,
  useGetBuilderProjectsQuery,
  useGetBuilderSkillsQuery,
  useGetBuilderExperiencesQuery,
  useGetBuilderTestimonialsQuery,
  useGetBuilderFAQsQuery,
  useGetBuilderWorkProcessesQuery,
  useGetBuilderStatisticsQuery,
  useGetBuilderClientsPartnersQuery,
  useGetBuilderServicesQuery,
} = pageBuilderContentApi;

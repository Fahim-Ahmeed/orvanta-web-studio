import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

if (!baseUrl) {
  throw new Error("NEXT_PUBLIC_API_URL is not configured.");
}

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: fetchBaseQuery({
    baseUrl: `${baseUrl}/`,
    credentials: "include",
  }),

tagTypes: [
  "Auth",
  "Projects",
  "Media",
  "About",
  "Skills",
  "Experiences",
  "Services",
  "Testimonials",
  "ClientsPartners",
  "Statistics",
  "WorkProcess",
  "FAQs",
  "Pages",
  "DesignSettings",
  "ContactInquiries",
],

  endpoints: () => ({}),
});
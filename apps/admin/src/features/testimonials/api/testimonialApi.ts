import { baseApi } from "../../../lib/baseApi";

import type {
  DeleteTestimonialResponse,
  TestimonialInput,
  TestimonialResponse,
  TestimonialsResponse,
} from "../types/testimonial.types";

export const testimonialApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTestimonials: builder.query<TestimonialsResponse, number>({
      query: (page) => `testimonials?page=${page}`,
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ _id }) => ({
                type: "Testimonials" as const,
                id: _id,
              })),
              { type: "Testimonials" as const, id: "LIST" },
            ]
          : [{ type: "Testimonials" as const, id: "LIST" }],
    }),

    getTestimonialById: builder.query<TestimonialResponse, string>({
      query: (id) => `testimonials/${id}`,
      providesTags: (_result, _error, id) => [
        { type: "Testimonials", id },
      ],
    }),

    createTestimonial: builder.mutation<
      TestimonialResponse,
      TestimonialInput
    >({
      query: (body) => ({
        url: "testimonials",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Testimonials", id: "LIST" }],
    }),

    updateTestimonial: builder.mutation<
      TestimonialResponse,
      { id: string; body: TestimonialInput }
    >({
      query: ({ id, body }) => ({
        url: `testimonials/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Testimonials", id },
        { type: "Testimonials", id: "LIST" },
      ],
    }),

    deleteTestimonial: builder.mutation<
      DeleteTestimonialResponse,
      string
    >({
      query: (id) => ({
        url: `testimonials/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Testimonials", id },
        { type: "Testimonials", id: "LIST" },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetTestimonialsQuery,
  useGetTestimonialByIdQuery,
  useCreateTestimonialMutation,
  useUpdateTestimonialMutation,
  useDeleteTestimonialMutation,
} = testimonialApi;

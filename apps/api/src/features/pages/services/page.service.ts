
import mongoose from "mongoose";

import { Media } from "../../media/models/media.model";
import Page, {
  type PageSectionDocument,
} from "../models/page.model";

import {
  validatePage,
  type ValidatedPage,
  type ValidatedPageSEO,
  type PageValidationOptions,
} from "../validators/page.validator";

export class PageServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "PageServiceError";
  }
}

interface PageListOptions {
  page?: number;
  limit?: number;
  status?: "draft" | "published";
}

const DEFAULT_SEO: ValidatedPageSEO = {
  metaTitle: "",
  metaDescription: "",
  canonicalUrl: "",
  ogTitle: "",
  ogDescription: "",
  ogImage: "",
  noIndex: false,
};

function validateOrThrow(
  input: unknown,
  options: PageValidationOptions = {},
): ValidatedPage {
  const result = validatePage(input, options);

  if (!result.success || !result.data) {
    throw new PageServiceError(
      result.message ?? "Invalid page data.",
      400,
    );
  }

  return result.data;
}

function normalizeDatabaseError(error: unknown): never {
  if (
    error instanceof mongoose.Error.ValidationError ||
    error instanceof mongoose.Error.CastError
  ) {
    throw new PageServiceError("Invalid page data.", 400);
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    throw new PageServiceError(
      "A page with this slug already exists.",
      409,
    );
  }

  throw error;
}

export class PageService {
  async list(options: PageListOptions = {}) {
    const page = Math.max(1, Math.floor(options.page ?? 1));

    const limit = Math.min(
      100,
      Math.max(1, Math.floor(options.limit ?? 10)),
    );

    const filter = options.status
      ? { status: options.status }
      : {};

    const [items, total] = await Promise.all([
      Page.find(filter)
        .select("-draftSections -publishedSnapshot")
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Page.countDocuments(filter),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getById(id: string) {
    if (!mongoose.isValidObjectId(id)) {
      throw new PageServiceError("Invalid page ID.", 400);
    }

    const page = await Page.findById(id).lean();

    if (!page) {
      throw new PageServiceError("Page not found.", 404);
    }

    return page;
  }

  async create(input: unknown) {
    const validated = validateOrThrow(input);

    try {
      return await Page.create({
        title: validated.title,
        slug: validated.slug,
        status: "draft",
        draftSections: validated.sections,
        draftSEO: validated.seo,
        publishedSnapshot: null,
        publishedAt: null,
      });
    } catch (error) {
      normalizeDatabaseError(error);
    }
  }

  async updateDraft(id: string, input: unknown) {
    if (!mongoose.isValidObjectId(id)) {
      throw new PageServiceError("Invalid page ID.", 400);
    }

    const validated = validateOrThrow(input);

    try {
      const updated = await Page.findByIdAndUpdate(
        id,
        {
          $set: {
            title: validated.title,
            slug: validated.slug,
            draftSections: validated.sections,
            draftSEO: validated.seo,
          },
        },
        {
          new: true,
          runValidators: true,
        },
      );

      if (!updated) {
        throw new PageServiceError("Page not found.", 404);
      }

      return updated;
    } catch (error) {
      if (error instanceof PageServiceError) {
        throw error;
      }

      normalizeDatabaseError(error);
    }
  }

  async publish(id: string) {
    if (!mongoose.isValidObjectId(id)) {
      throw new PageServiceError("Invalid page ID.", 400);
    }

    const page = await Page.findById(id);

    if (!page) {
      throw new PageServiceError("Page not found.", 404);
    }



const draftSections: PageSectionDocument[] =
  page.draftSections.map(
    (section: PageSectionDocument): PageSectionDocument => {
      return {
        id: section.id,
        type: section.type,
        enabled: section.enabled,
        displayOrder: section.displayOrder,
        variant: section.variant,
        animationPreset: section.animationPreset,
        settings: section.settings as Record<string, unknown>,
      };
    },
  );



    const draftSEO = page.draftSEO
  ? {
      metaTitle: page.draftSEO.metaTitle ?? "",
      metaDescription: page.draftSEO.metaDescription ?? "",
      canonicalUrl: page.draftSEO.canonicalUrl ?? "",
      ogTitle: page.draftSEO.ogTitle ?? "",
      ogDescription: page.draftSEO.ogDescription ?? "",
      ogImage: page.draftSEO.ogImage ?? "",
      noIndex: page.draftSEO.noIndex ?? false,
    }
  : DEFAULT_SEO;

const validated = validateOrThrow(
  {
    title: page.title,
    slug: page.slug,
    status: "published",
    sections: draftSections,
    seo: draftSEO,
  },
  { mode: "publish" },
);

    const nextVersion =
      (page.publishedSnapshot?.version ?? 0) + 1;

    const publishedAt = new Date();

    page.status = "published";

    page.publishedSnapshot = {
      title: validated.title,
      slug: validated.slug,
      sections: validated.sections,
      seo: validated.seo,
      version: nextVersion,
      publishedAt,
    };

    page.publishedAt = publishedAt;

    try {
      await page.save();
      return page;
    } catch (error) {
      normalizeDatabaseError(error);
    }
  }

  async unpublish(id: string) {
    if (!mongoose.isValidObjectId(id)) {
      throw new PageServiceError("Invalid page ID.", 400);
    }

    const page = await Page.findByIdAndUpdate(
      id,
      {
        $set: {
          status: "draft",
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!page) {
      throw new PageServiceError("Page not found.", 404);
    }

    return page;
  }


async listPublishedForSitemap() {
  const pages = await Page.find({
    status: "published",
    publishedSnapshot: { $ne: null },
  })
    .select(
      "publishedSnapshot.slug publishedSnapshot.publishedAt publishedSnapshot.seo",
    )
    .sort({ "publishedSnapshot.publishedAt": -1 })
    .lean();

  return pages
    .filter((page) => page.publishedSnapshot)
    .map((page) => ({
      slug: page.publishedSnapshot!.slug,
      publishedAt: page.publishedSnapshot!.publishedAt,
      seo: {
        noIndex: page.publishedSnapshot!.seo?.noIndex ?? false,
        canonicalUrl:
          page.publishedSnapshot!.seo?.canonicalUrl ?? "",
      },
    }));
}

  async getPublishedBySlug(slug: string) {
    const normalizedSlug = slug.trim().toLowerCase();

    const page = await Page.findOne({
      "publishedSnapshot.slug": normalizedSlug,
      status: "published",
      publishedSnapshot: { $ne: null },
    })
      .select("publishedSnapshot")
      .lean();

    if (!page?.publishedSnapshot) {
      throw new PageServiceError(
        "Published page not found.",
        404,
      );
    }

    const sections = (
      page.publishedSnapshot.sections ?? []
    ) as PageSectionDocument[];

    // Collect valid media IDs from published section settings.
    const mediaIds = [
      ...new Set(
        sections
          .map((section) => section.settings?.mediaId)
          .filter(
            (id): id is string =>
              typeof id === "string" &&
              mongoose.isValidObjectId(id),
          ),
      ),
    ];

    // Resolve only image assets belonging to the Orvanta media library.
    const mediaRecords = mediaIds.length
      ? await Media.find({
          _id: { $in: mediaIds },
          folder: { $regex: /^orvanta(?:\/|$)/ },
          resourceType: "image",
        })
          .select("_id secureUrl displayName altText")
          .lean()
      : [];

    const mediaById = new Map(
      mediaRecords.map((media) => [
        String(media._id),
        {
          url: media.secureUrl,
          altText: media.altText ?? "",
          displayName: media.displayName ?? "",
        },
      ]),
    );

    const resolvedSections = sections.map((section) => {
      const mediaId = section.settings?.mediaId;

      const resolvedMedia =
        typeof mediaId === "string"
          ? mediaById.get(mediaId) ?? null
          : null;

      return {
        ...section,
        settings: {
          ...section.settings,
          resolvedMedia,
        },
      };
    });

    return {
      title: page.publishedSnapshot.title,
      slug: page.publishedSnapshot.slug,
      sections: resolvedSections,
      seo: page.publishedSnapshot.seo ?? DEFAULT_SEO,
      version: page.publishedSnapshot.version,
      publishedAt: page.publishedSnapshot.publishedAt,
    };
  }
}

export const pageService = new PageService();


import { About } from "../models/about.model";
import type { ValidatedAboutInput } from "../validators/about.validator";
import { Media } from "../../media/models/media.model";

export class AboutServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "AboutServiceError";
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function handleDatabaseError(error: unknown): never {
  if (isDuplicateKeyError(error)) {
    throw new AboutServiceError(
      "Company profile already exists.",
      409,
    );
  }

  throw error;
}

async function validateImageAsset(
  assetId: string | undefined,
  fieldName: string,
): Promise<void> {
  if (assetId === undefined || assetId === "") {
    return;
  }

  const media = await Media.findOne({
    assetId,
    resourceType: "image",
  })
    .select("assetId")
    .lean()
    .exec();

  if (!media) {
    throw new AboutServiceError(
      `${fieldName} must reference an existing image in the Media Library.`,
      400,
    );
  }
}

async function validateMediaReferences(
  input: ValidatedAboutInput,
): Promise<void> {
  await Promise.all([
    validateImageAsset(input.logoAssetId, "Logo"),
    validateImageAsset(
      input.coverImageAssetId,
      "Cover image",
    ),
  ]);
}

async function attachMediaReferences<
  T extends {
    toObject: () => Record<string, unknown>;
    logoAssetId?: string;
    coverImageAssetId?: string;
  },
>(about: T) {
  const findImage = async (assetId?: string) => {
    if (!assetId) {
      return null;
    }

    return Media.findOne({
      assetId,
      resourceType: "image",
    })
      .select("assetId secureUrl displayName altText -_id")
      .lean()
      .exec();
  };

  const [logoMedia, coverImageMedia] = await Promise.all([
    findImage(about.logoAssetId),
    findImage(about.coverImageAssetId),
  ]);

  return {
    ...about.toObject(),
    logoMedia,
    coverImageMedia,
  };
}

export async function createAbout(
  input: ValidatedAboutInput,
) {
  await validateMediaReferences(input);

  try {
    const about = await About.create({
      ...input,
      singletonKey: "company-profile",
    });

    return await attachMediaReferences(about);
  } catch (error) {
    handleDatabaseError(error);
  }
}

export async function getAdminAbout() {
  const about = await About.findOne({
    singletonKey: "company-profile",
  }).exec();

  if (!about) {
    return null;
  }

  return attachMediaReferences(about);
}

export async function getPublicAbout() {
  const about = await About.findOne({
    singletonKey: "company-profile",
    status: "published",
  }).exec();

  if (!about) {
    throw new AboutServiceError(
      "Published company profile not found.",
      404,
    );
  }

  return attachMediaReferences(about);
}

export async function updateAbout(
  input: ValidatedAboutInput,
) {
  await validateMediaReferences(input);

  try {
    const about = await About.findOneAndUpdate(
      { singletonKey: "company-profile" },
      { $set: input },
      {
        new: true,
        runValidators: true,
      },
    ).exec();

    if (!about) {
      throw new AboutServiceError(
        "Company profile not found. Create the profile first.",
        404,
      );
    }

    return await attachMediaReferences(about);
  } catch (error) {
    if (error instanceof AboutServiceError) {
      throw error;
    }

    handleDatabaseError(error);
  }
}

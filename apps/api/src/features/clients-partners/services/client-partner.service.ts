import {
  createPaginationMeta,
  parsePositiveInteger,
} from "../../../shared/pagination/pagination.utils";
import { Media } from "../../media/models/media.model";
import { ClientPartner } from "../models/client-partner.model";
import type {
  ClientPartnerType,
  ValidatedClientPartnerInput,
} from "../validators/client-partner.validator";

export const CLIENT_PARTNERS_PAGE_SIZE = 10;

export class ClientPartnerServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "ClientPartnerServiceError";
  }
}

function assertValidId(id: string): void {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    throw new ClientPartnerServiceError(
      "Invalid client/partner ID.",
      400,
    );
  }
}

async function validateLogoReference(
  logoAssetId: string,
): Promise<void> {
  if (!logoAssetId) return;

  const media = await Media.findOne({
    assetId: logoAssetId,
    resourceType: "image",
    folder: { $regex: /^orvanta(?:\/|$)/ },
  })
    .select("assetId")
    .lean()
    .exec();

  if (!media) {
    throw new ClientPartnerServiceError(
      "Logo must reference an existing image inside the Orvanta Media Library.",
      400,
    );
  }
}

async function attachLogoMedia<T extends { logoAssetId: string }>(
  record: T,
) {
  const logoMedia = record.logoAssetId
    ? await Media.findOne({
        assetId: record.logoAssetId,
        resourceType: "image",
      })
        .select("assetId secureUrl displayName altText -_id")
        .lean()
        .exec()
    : null;

  return {
    ...("toObject" in record &&
    typeof record.toObject === "function"
      ? record.toObject()
      : record),
    logoMedia,
  };
}

function parsePage(value: unknown): number {
  const page = parsePositiveInteger(value, {
    defaultValue: 1,
  });

  if (page === null) {
    throw new ClientPartnerServiceError(
      "Invalid page number.",
      400,
    );
  }

  return page;
}

function parseType(value: unknown): ClientPartnerType | undefined {
  if (value === undefined || value === "") return undefined;

  if (value !== "client" && value !== "partner") {
    throw new ClientPartnerServiceError(
      "type must be either client or partner.",
      400,
    );
  }

  return value;
}

export async function createClientPartner(
  input: ValidatedClientPartnerInput,
) {
  await validateLogoReference(input.logoAssetId);

  const record = await ClientPartner.create(input);
  return attachLogoMedia(record);
}

export async function getClientPartners(
  pageValue: unknown = 1,
  options: {
    publishedOnly?: boolean;
    type?: unknown;
  } = {},
) {
  const page = parsePage(pageValue);
  const type = parseType(options.type);
  const filter: Record<string, unknown> = {};

  if (options.publishedOnly) {
    filter.status = "published";
  }

  if (type) {
    filter.type = type;
  }

  const skip = (page - 1) * CLIENT_PARTNERS_PAGE_SIZE;

  const [records, total] = await Promise.all([
    ClientPartner.find(filter)
      .sort({ displayOrder: 1, createdAt: -1, _id: 1 })
      .skip(skip)
      .limit(CLIENT_PARTNERS_PAGE_SIZE)
      .lean()
      .exec(),
    ClientPartner.countDocuments(filter).exec(),
  ]);

  const items = await Promise.all(
    records.map((record) => attachLogoMedia(record)),
  );

  return {
    items,
    pagination: createPaginationMeta(
      page,
      CLIENT_PARTNERS_PAGE_SIZE,
      total,
    ),
  };
}

export async function getClientPartnerById(id: string) {
  assertValidId(id);

  const record = await ClientPartner.findById(id).exec();

  if (!record) {
    throw new ClientPartnerServiceError(
      "Client/partner not found.",
      404,
    );
  }

  return attachLogoMedia(record);
}

export async function getPublishedClientPartnerById(id: string) {
  assertValidId(id);

  const record = await ClientPartner.findOne({
    _id: id,
    status: "published",
  }).exec();

  if (!record) {
    throw new ClientPartnerServiceError(
      "Client/partner not found.",
      404,
    );
  }

  return attachLogoMedia(record);
}

export async function updateClientPartner(
  id: string,
  input: ValidatedClientPartnerInput,
) {
  assertValidId(id);
  await validateLogoReference(input.logoAssetId);

  const record = await ClientPartner.findByIdAndUpdate(
    id,
    { $set: input },
    { new: true, runValidators: true },
  ).exec();

  if (!record) {
    throw new ClientPartnerServiceError(
      "Client/partner not found.",
      404,
    );
  }

  return attachLogoMedia(record);
}

export async function deleteClientPartner(
  id: string,
): Promise<void> {
  assertValidId(id);

  const record = await ClientPartner.findByIdAndDelete(id).exec();

  if (!record) {
    throw new ClientPartnerServiceError(
      "Client/partner not found.",
      404,
    );
  }
}

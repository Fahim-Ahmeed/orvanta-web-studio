export type ContentStatus = "draft" | "published";

export interface SharedContentFields {
  status: ContentStatus;
  displayOrder: number;
}
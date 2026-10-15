"use client";

import { useParams, useRouter } from "next/navigation";

import { useGetPageByIdQuery } from "../api/pagesApi";
import PageBuilderEditor from "./PageBuilderEditor";

export default function PageBuilderContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const { data, isLoading, isError } = useGetPageByIdQuery(id);

  if (isLoading) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Loading builder...
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="space-y-4 p-6">
        <p className="text-sm text-destructive">Unable to load this page.</p>

        <button
          type="button"
          onClick={() => router.push("/dashboard/pages")}
          className="rounded-lg border border-border px-4 py-2 text-sm"
        >
          Back to Pages
        </button>
      </div>
    );
  }

  return <PageBuilderEditor key={data.data._id} page={data.data} />;
}

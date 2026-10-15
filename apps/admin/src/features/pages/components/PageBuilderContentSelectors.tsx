"use client";

import type { ReactNode } from "react";
import {
  useGetBuilderAboutQuery,
  useGetBuilderProjectsQuery,
  useGetBuilderSkillsQuery,
  useGetBuilderExperiencesQuery,
  useGetBuilderTestimonialsQuery,
  useGetBuilderFAQsQuery,
  useGetBuilderWorkProcessesQuery,
  useGetBuilderStatisticsQuery,
  useGetBuilderClientsPartnersQuery,
} from "../api/pageBuilderContentApi";

type BuilderSection = {
  id: string;
  type: string;
  settings: Record<string, unknown>;
};

type ContentOption = {
  id: string;
  label: string;
};

type Props = {
  section: BuilderSection;
  onUpdateSetting: (sectionId: string, key: string, value: unknown) => void;
};

function ChoiceList({
  title,
  options,
  selectedIds,
  loading,
  onChange,
}: {
  title: string;
  options: ContentOption[];
  selectedIds: string[];
  loading: boolean;
  onChange: (ids: string[]) => void;
}) {
  function toggle(id: string, checked: boolean) {
    const nextIds = checked
      ? [...new Set([...selectedIds, id])]
      : selectedIds.filter((selectedId) => selectedId !== id);

    onChange(nextIds);
  }

  return (
    <div className="space-y-3 rounded-lg border border-border p-4">
      <h4 className="text-sm font-semibold">{title}</h4>

      {loading ? (
        <p className="text-sm text-muted-foreground">
          Loading published content...
        </p>
      ) : options.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No published items available.
        </p>
      ) : (
        <div className="max-h-64 space-y-2 overflow-y-auto">
          {options.map((option) => (
            <label
              key={option.id}
              className="flex cursor-pointer items-start gap-2 rounded-md p-1 text-sm"
            >
              <input
                type="checkbox"
                checked={selectedIds.includes(option.id)}
                onChange={(event) =>
                  toggle(option.id, event.currentTarget.checked)
                }
                className="mt-1 shrink-0"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Selected: {selectedIds.length}
      </p>
    </div>
  );
}

function SelectedContent({
  section,
  settingKey,
  title,
  options,
  loading,
  onUpdateSetting,
}: Props & {
  settingKey: string;
  title: string;
  options: ContentOption[];
  loading: boolean;
}) {
  const value = section.settings[settingKey];

  const selectedIds = Array.isArray(value)
    ? [
        ...new Set(
          value.filter((item): item is string => typeof item === "string"),
        ),
      ]
    : [];

  return (
    <ChoiceList
      title={title}
      options={options}
      selectedIds={selectedIds}
      loading={loading}
      onChange={(ids) => onUpdateSetting(section.id, settingKey, ids)}
    />
  );
}

function AboutSelector({ section, onUpdateSetting }: Props) {
  const { data, isLoading, isError } = useGetBuilderAboutQuery();
  const about = data?.about;
  const usePublishedAbout = section.settings.usePublishedAbout === true;

  return (
    <div className="mt-4 space-y-3 rounded-lg border border-border p-4">
      <h4 className="text-sm font-semibold">Published About Profile</h4>

      {isLoading && (
        <p className="text-sm text-muted-foreground">
          Loading About profile...
        </p>
      )}

      {isError && (
        <p className="text-sm text-destructive">
          Could not load the About profile.
        </p>
      )}

      {!isLoading && !isError && !about && (
        <p className="text-sm text-muted-foreground">
          No About profile is available.
        </p>
      )}

      {about && (
        <>
          <div className="space-y-1">
            <p className="font-medium">{about.companyName}</p>
            {about.tagline && (
              <p className="text-sm text-muted-foreground">{about.tagline}</p>
            )}
            {about.introduction && (
              <p className="text-sm">{about.introduction}</p>
            )}
          </div>

          <label className="flex cursor-pointer items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={usePublishedAbout}
              onChange={(event) =>
                onUpdateSetting(
                  section.id,
                  "usePublishedAbout",
                  event.currentTarget.checked,
                )
              }
              className="mt-1"
            />
            <span>Use published About profile for this section</span>
          </label>
        </>
      )}
    </div>
  );
}

function ProjectsSelector(props: Props) {
  const { data, isLoading } = useGetBuilderProjectsQuery();

  const options = (data?.projects ?? []).map((item) => ({
    id: item._id,
    label: item.title,
  }));

  return (
    <SelectedContent
      {...props}
      title="Choose Projects"
      settingKey="projectIds"
      options={options}
      loading={isLoading}
    />
  );
}

function SkillsSelector(props: Props) {
  const { data, isLoading } = useGetBuilderSkillsQuery();

  const options = (data?.skills ?? []).map((item) => ({
    id: item._id,
    label: item.name,
  }));

  return (
    <SelectedContent
      {...props}
      title="Choose Skills"
      settingKey="skillIds"
      options={options}
      loading={isLoading}
    />
  );
}

function ExperienceSelector(props: Props) {
  const { data, isLoading } = useGetBuilderExperiencesQuery();

  const options = (data?.experiences ?? []).map((item) => ({
    id: item._id,
    label: item.title,
  }));

  return (
    <SelectedContent
      {...props}
      title="Choose Experience Items"
      settingKey="experienceIds"
      options={options}
      loading={isLoading}
    />
  );
}

function TestimonialsSelector(props: Props) {
  const { data, isLoading } = useGetBuilderTestimonialsQuery();

  const options = (data?.data ?? []).map((item) => ({
    id: item._id,
    label: item.reviewerName,
  }));

  return (
    <SelectedContent
      {...props}
      title="Choose Testimonials"
      settingKey="testimonialIds"
      options={options}
      loading={isLoading}
    />
  );
}

function FAQsSelector(props: Props) {
  const { data, isLoading } = useGetBuilderFAQsQuery();

  const options = (data?.faqs ?? []).map((item) => ({
    id: item._id,
    label: item.question,
  }));

  return (
    <SelectedContent
      {...props}
      title="Choose FAQs"
      settingKey="faqIds"
      options={options}
      loading={isLoading}
    />
  );
}

function WorkProcessesSelector(props: Props) {
  const { data, isLoading } = useGetBuilderWorkProcessesQuery();

  const options = (data?.workProcesses ?? []).map((item) => ({
    id: item._id,
    label: item.title,
  }));

  return (
    <SelectedContent
      {...props}
      title="Choose Work Process Steps"
      settingKey="stepIds"
      options={options}
      loading={isLoading}
    />
  );
}

function StatisticsSelector(props: Props) {
  const { data, isLoading } = useGetBuilderStatisticsQuery();

  const options = (data?.statistics ?? []).map((item) => ({
    id: item._id,
    label: `${item.label} — ${item.value}`,
  }));

  return (
    <SelectedContent
      {...props}
      title="Choose Statistics"
      settingKey="statisticIds"
      options={options}
      loading={isLoading}
    />
  );
}

function ClientsPartnersSelector(props: Props) {
  const { data, isLoading } = useGetBuilderClientsPartnersQuery();

  const options = (data?.data ?? []).map((item) => ({
    id: item._id,
    label: `${item.name} (${item.type})`,
  }));

  return (
    <SelectedContent
      {...props}
      title="Choose Clients & Partners"
      settingKey="clientPartnerIds"
      options={options}
      loading={isLoading}
    />
  );
}

export function PageBuilderContentSelectors(props: Props) {
  let selector: ReactNode = null;

  switch (props.section.type) {
    case "projects":
      selector = <ProjectsSelector {...props} />;
      break;

    case "skills":
      selector = <SkillsSelector {...props} />;
      break;

    case "experience":
      selector = <ExperienceSelector {...props} />;
      break;

    case "testimonials":
      selector = <TestimonialsSelector {...props} />;
      break;

    case "faq":
      selector = <FAQsSelector {...props} />;
      break;

    case "process":
      selector = <WorkProcessesSelector {...props} />;
      break;

    case "about":
      selector = <AboutSelector {...props} />;
      break;

    case "statistics":
      selector = <StatisticsSelector {...props} />;
      break;

    case "clients-partners":
      selector = <ClientsPartnersSelector {...props} />;
      break;

    default:
      return null;
  }

  return <div className="mt-4">{selector}</div>;
}

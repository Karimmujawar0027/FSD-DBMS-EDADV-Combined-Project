"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  Bookmark,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Send,
  Shield,
  Trash2,
} from "lucide-react";
import type { CategorySlug, ComplaintSeverity, MapCoordinate } from "@/types";
import { ISSUE_CATEGORIES, SOLAPUR_WARDS } from "@/lib/constants";
import { complaintSchema, type ComplaintFormValues } from "@/lib/validators";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { CategoryIcon } from "@/components/common/CategoryIcon";
import { DemoNoticeBanner } from "@/components/common/DemoNoticeBanner";
import { LocationPicker } from "@/components/maps/LocationPicker";
import { formatCoordinates } from "@/components/maps/map-utils";
import { cn } from "@/lib/utils";

const VALID_CATEGORIES = new Set<CategorySlug>(
  ISSUE_CATEGORIES.map((c) => c.slug)
);

const SEVERITY_OPTIONS: Array<{
  value: ComplaintSeverity;
  label: string;
  note: string;
}> = [
  { value: "low", label: "Low", note: "Minor inconvenience, routine schedule" },
  { value: "medium", label: "Medium", note: "Standard ward maintenance needed" },
  { value: "high", label: "High", note: "Disrupts traffic, sanitation, or safety" },
  { value: "critical", label: "Critical", note: "Immediate public hazard or outage" },
];

type FormErrors = Partial<Record<keyof ComplaintFormValues, string>>;
const REPORT_DRAFT_KEY = "civiccare-report-draft";

interface ReportDraft {
  category: CategorySlug;
  severity: ComplaintSeverity;
  title: string;
  description: string;
  wardId: string;
  address: string;
  pickedCoordinates: MapCoordinate | null;
  isAnonymous: boolean;
  isPublic: boolean;
  savedAt: string;
}

export function ReportComplaintForm() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") as CategorySlug | null;
  const initialCategory: CategorySlug =
    categoryParam && VALID_CATEGORIES.has(categoryParam) ? categoryParam : "roads";

  return (
    <ReportComplaintFormInner
      key={initialCategory}
      initialCategory={initialCategory}
    />
  );
}

function ReportComplaintFormInner({
  initialCategory,
}: {
  initialCategory: CategorySlug;
}) {
  const [category, setCategory] = useState<CategorySlug>(initialCategory);
  const [severity, setSeverity] = useState<ComplaintSeverity>("medium");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [wardId, setWardId] = useState("");
  const [address, setAddress] = useState("");
  const [pickedCoordinates, setPickedCoordinates] =
    useState<MapCoordinate | null>(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isPublic, setIsPublic] = useState(true);
  const [selectedFileNames, setSelectedFileNames] = useState<string[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);

  const wardOptions = SOLAPUR_WARDS.map((w) => ({
    value: w.id,
    label: `${w.name} (${w.zone})`,
  }));

  const selectedCategoryObj = ISSUE_CATEGORIES.find((c) => c.slug === category);
  const selectedWardObj = SOLAPUR_WARDS.find((w) => w.id === wardId);

  useEffect(() => {
    const restoreTimeoutId = window.setTimeout(() => {
      try {
        const storedDraft = window.localStorage.getItem(REPORT_DRAFT_KEY);
        if (storedDraft) {
          const draft = JSON.parse(storedDraft) as ReportDraft;
          setCategory(draft.category);
          setSeverity(draft.severity);
          setTitle(draft.title);
          setDescription(draft.description);
          setWardId(draft.wardId);
          setAddress(draft.address);
          setPickedCoordinates(draft.pickedCoordinates);
          setIsAnonymous(draft.isAnonymous);
          setIsPublic(draft.isPublic);
          setDraftSavedAt(draft.savedAt);
          toast.success("Saved report draft restored", {
            id: "draft-restored",
          });
        }
      } catch {
        window.localStorage.removeItem(REPORT_DRAFT_KEY);
        toast.error("Could not restore the saved report draft");
      } finally {
        setDraftReady(true);
      }
    }, 0);

    return () => window.clearTimeout(restoreTimeoutId);
  }, []);

  useEffect(() => {
    if (!draftReady) return;

    const hasDraftContent =
      title.trim() ||
      description.trim() ||
      wardId ||
      address.trim() ||
      pickedCoordinates ||
      isAnonymous ||
      !isPublic ||
      category !== initialCategory ||
      severity !== "medium";

    if (!hasDraftContent) {
      window.localStorage.removeItem(REPORT_DRAFT_KEY);
      const clearStatusTimeoutId = window.setTimeout(() => {
        setDraftSavedAt(null);
      }, 0);
      return () => window.clearTimeout(clearStatusTimeoutId);
    }

    const timeoutId = window.setTimeout(() => {
      const draft: ReportDraft = {
        category,
        severity,
        title,
        description,
        wardId,
        address,
        pickedCoordinates,
        isAnonymous,
        isPublic,
        savedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(REPORT_DRAFT_KEY, JSON.stringify(draft));
      setDraftSavedAt(draft.savedAt);
    }, 700);

    return () => window.clearTimeout(timeoutId);
  }, [
    address,
    category,
    description,
    draftReady,
    initialCategory,
    isAnonymous,
    isPublic,
    pickedCoordinates,
    severity,
    title,
    wardId,
  ]);

  const clearFieldError = (field: keyof ComplaintFormValues) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const saveDraft = () => {
    const hasDraftContent =
      title.trim() ||
      description.trim() ||
      wardId ||
      address.trim() ||
      pickedCoordinates ||
      isAnonymous ||
      !isPublic ||
      category !== initialCategory ||
      severity !== "medium";

    if (!hasDraftContent) {
      toast.error("Enter some report details before saving a draft");
      return;
    }

    const draft: ReportDraft = {
      category,
      severity,
      title,
      description,
      wardId,
      address,
      pickedCoordinates,
      isAnonymous,
      isPublic,
      savedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(REPORT_DRAFT_KEY, JSON.stringify(draft));
    setDraftSavedAt(draft.savedAt);
    toast.success("Report draft saved");
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;
    const names = Array.from(files)
      .slice(0, 3)
      .map((f) => `${f.name} (${Math.max(1, Math.round(f.size / 1024))} KB)`);
    setSelectedFileNames(names);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = complaintSchema.safeParse({
      title,
      category,
      severity,
      description,
      wardId,
      address,
      latitude: pickedCoordinates?.lat,
      longitude: pickedCoordinates?.lng,
      isAnonymous,
      isPublic,
    });

    if (!parsed.success) {
      const nextErrors: FormErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ComplaintFormValues | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      toast.error("Please correct the highlighted report fields");
      const firstKey = Object.keys(nextErrors)[0];
      if (firstKey) {
        const targetEl = document.getElementById(`report-${firstKey}`);
        targetEl?.focus();
      }
      return;
    }

    setErrors({});
    toast.success("Complaint details validated");
    setPreviewModalOpen(true);
  };

  const handleReset = () => {
    setTitle("");
    setDescription("");
    setWardId("");
    setAddress("");
    setPickedCoordinates(null);
    setCategory(initialCategory);
    setSeverity("medium");
    setIsAnonymous(false);
    setIsPublic(true);
    setSelectedFileNames([]);
    setErrors({});
    window.localStorage.removeItem(REPORT_DRAFT_KEY);
    setDraftSavedAt(null);
    toast.success("Draft cleared and form reset");
  };

  return (
    <div className="space-y-6">
      <DemoNoticeBanner
        title="Phase 1 Interactive Submission Structure"
        message="This form performs client-side Zod schema validation and previews your structured payload. Live database persistence, Cloudinary media upload, and reference number generation will be enabled in Phase 2."
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main Form */}
        <div className="lg:col-span-8">
          <Card padding="lg">
            <form onSubmit={handleSubmit} noValidate className="space-y-7">
              {/* Category Selection */}
              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold text-[var(--color-navy)]">
                  1. Issue Category <span className="text-[var(--color-danger)]">*</span>
                </legend>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Pre-populated when launched from homepage category cards (via{" "}
                  <code className="font-mono text-[11px]">?category=</code>).
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {ISSUE_CATEGORIES.map((item) => {
                    const checked = category === item.slug;
                    return (
                      <label
                        key={item.slug}
                        className={cn(
                          "flex min-h-[56px] cursor-pointer items-center gap-3 rounded-[var(--radius-md)] border p-3 transition-colors",
                          checked
                            ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-navy)] ring-1 ring-[var(--color-primary)]"
                            : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-bg-main)]"
                        )}
                      >
                        <input
                          type="radio"
                          name="category"
                          value={item.slug}
                          checked={checked}
                          onChange={() => {
                            setCategory(item.slug);
                            clearFieldError("category");
                          }}
                          className="sr-only"
                        />
                        <span
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border",
                            checked
                              ? "border-[var(--color-primary-border)] bg-[var(--color-surface)] text-[var(--color-primary)]"
                              : "border-[var(--color-border)] bg-[var(--color-bg-main)] text-[var(--color-text-secondary)]"
                          )}
                        >
                          <CategoryIcon category={item.slug} className="h-4 w-4" />
                        </span>
                        <span className="text-xs sm:text-sm font-medium leading-tight">
                          {item.name}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {/* Title & Severity */}
              <div className="space-y-5 border-t border-[var(--color-border)] pt-6">
                <Input
                  id="report-title"
                  name="title"
                  label="2. Complaint Title"
                  required
                  placeholder="e.g., Broken water pipeline near Vijapur Road Sector 2"
                  hint="Summarize the exact civic issue and nearby spot in 10–120 characters."
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    clearFieldError("title");
                  }}
                  error={errors.title}
                />

                <fieldset className="space-y-2.5">
                  <legend className="text-sm font-medium text-[var(--color-text-primary)]">
                    3. Severity Level <span className="text-[var(--color-danger)]">*</span>
                  </legend>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                    {SEVERITY_OPTIONS.map((opt) => {
                      const active = severity === opt.value;
                      return (
                        <label
                          key={opt.value}
                          className={cn(
                            "flex cursor-pointer flex-col gap-0.5 rounded-[var(--radius-md)] border p-3 transition-colors",
                            active
                              ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                              : "border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-bg-main)]"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[var(--color-navy)]">
                              {opt.label}
                            </span>
                            <input
                              type="radio"
                              name="severity"
                              value={opt.value}
                              checked={active}
                              onChange={() => setSeverity(opt.value)}
                              className="h-4 w-4 accent-[var(--color-primary)]"
                            />
                          </div>
                          <span className="text-[11px] leading-snug text-[var(--color-text-secondary)]">
                            {opt.note}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <Textarea
                  id="report-description"
                  name="description"
                  label="4. Detailed Description"
                  required
                  rows={4}
                  placeholder="Describe the duration, public impact, safety risks, and any useful context for the municipal field crew..."
                  hint="Minimum 20 characters for accurate department routing."
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    clearFieldError("description");
                  }}
                  error={errors.description}
                />
              </div>

              {/* Location & Ward */}
              <div className="space-y-5 border-t border-[var(--color-border)] pt-6">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Select
                    id="report-wardId"
                    name="wardId"
                    label="5. Solapur Municipal Ward"
                    required
                    placeholder="Select your ward..."
                    options={wardOptions}
                    value={wardId}
                    onChange={(e) => {
                      setWardId(e.target.value);
                      clearFieldError("wardId");
                    }}
                    error={errors.wardId}
                  />

                  <Input
                    id="report-address"
                    name="address"
                    label="6. Street Address / Landmark"
                    required
                    autoComplete="street-address"
                    placeholder="e.g., Near Central Bus Bay, Saat Rasta"
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      clearFieldError("address");
                    }}
                    error={errors.address}
                  />
                </div>

                {/* Interactive OpenStreetMap Pin Picker */}
                <LocationPicker
                  wardId={wardId}
                  selectedPosition={pickedCoordinates}
                  onPositionChange={setPickedCoordinates}
                  onAddressHint={(suggested) => {
                    if (!address.trim()) {
                      setAddress(suggested);
                      clearFieldError("address");
                    }
                  }}
                />
              </div>

              {/* Photo Upload UI Placeholder */}
              <div className="space-y-3 border-t border-[var(--color-border)] pt-6">
                <label
                  htmlFor="report-photos"
                  className="block text-sm font-medium text-[var(--color-text-primary)]"
                >
                  7. Supporting Photographs (UI Preview)
                </label>
                <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-main)] p-5 text-center space-y-3">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-primary)]">
                    <Camera className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="report-photos"
                      className="inline-block cursor-pointer text-sm font-semibold text-[var(--color-primary)] hover:underline"
                    >
                      Choose local image files to preview
                    </label>
                    <input
                      id="report-photos"
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      Up to 3 images (JPG, PNG, WebP). Cloud upload via Cloudinary
                      activates in Phase 2.
                    </p>
                  </div>

                  {selectedFileNames.length > 0 ? (
                    <ul className="mx-auto max-w-md space-y-1.5 pt-2 text-left">
                      {selectedFileNames.map((fileName) => (
                        <li
                          key={fileName}
                          className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs text-[var(--color-navy)]"
                        >
                          <span className="truncate">{fileName}</span>
                          <span className="ml-2 shrink-0 text-[var(--color-success)] font-medium">
                            Selected
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>

              {/* Privacy & Visibility Toggles */}
              <div className="space-y-3 border-t border-[var(--color-border)] pt-6">
                <p className="text-sm font-semibold text-[var(--color-navy)]">
                  8. Privacy &amp; Public Visibility Preferences
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)]/60 p-4">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded accent-[var(--color-primary)]"
                    />
                    <div className="space-y-0.5">
                      <span className="flex items-center gap-1.5 text-sm font-medium text-[var(--color-navy)]">
                        <Shield className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                        Report Anonymously
                      </span>
                      <span className="block text-xs text-[var(--color-text-secondary)]">
                        Hide your name on public complaint feeds while retaining ward
                        routing.
                      </span>
                    </div>
                  </label>

                  <label className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)]/60 p-4">
                    <input
                      type="checkbox"
                      checked={isPublic}
                      onChange={(e) => setIsPublic(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded accent-[var(--color-primary)]"
                    />
                    <div className="space-y-0.5">
                      <span className="flex items-center gap-1.5 text-sm font-medium text-[var(--color-navy)]">
                        {isPublic ? (
                          <Eye className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                        ) : (
                          <EyeOff className="h-4 w-4 text-[var(--color-text-secondary)]" aria-hidden="true" />
                        )}
                        {isPublic ? "Public Visibility Enabled" : "Private to Reviewers"}
                      </span>
                      <span className="block text-xs text-[var(--color-text-secondary)]">
                        {isPublic
                          ? "Visible on Explore Issues so neighbors can support the report."
                          : "Restricted from public feeds; visible only to municipal staff."}
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Submit Bar */}
              <div className="space-y-3 border-t border-[var(--color-border)] pt-6">
                {draftSavedAt ? (
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    Draft saved at {new Date(draftSavedAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                ) : null}
                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleReset}
                    leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                  >
                    Reset Form
                  </Button>
                  <div className="flex flex-col-reverse sm:flex-row gap-2.5">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={saveDraft}
                      leftIcon={<Bookmark className="h-4 w-4" aria-hidden="true" />}
                    >
                      Save Draft
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
                    >
                      Validate &amp; Preview Submission
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          </Card>
        </div>

        {/* Right Sidebar: Routing & Guidelines */}
        <aside className="lg:col-span-4 space-y-5">
          <Card className="space-y-4">
            <h2 className="text-base font-semibold text-[var(--color-navy)]">
              Selected Department Routing
            </h2>
            {selectedCategoryObj ? (
              <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] p-4 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                    <CategoryIcon category={selectedCategoryObj.slug} className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--color-navy)]">
                      {selectedCategoryObj.name}
                    </p>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      {selectedCategoryObj.department}
                    </p>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  Target SLA resolution guideline:{" "}
                  <span className="font-semibold text-[var(--color-navy)]">
                    {selectedCategoryObj.slaHours} hours
                  </span>{" "}
                  after municipal review.
                </p>
              </div>
            ) : null}
          </Card>

          <Card className="space-y-3">
            <h2 className="text-base font-semibold text-[var(--color-navy)]">
              Reporting Checklist
            </h2>
            <ul className="space-y-2.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]"
                  aria-hidden="true"
                />
                <span>Include a nearby intersection or landmark in the address.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]"
                  aria-hidden="true"
                />
                <span>Choose Critical severity only for active safety hazards.</span>
              </li>
              <li className="flex items-start gap-2">
                <Lock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span>
                  No personal data is transmitted or stored in Phase 1.
                </span>
              </li>
            </ul>
          </Card>
        </aside>
      </div>

      {/* Phase 1 Validation Preview Modal */}
      <Modal
        open={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        title="Complaint Payload Validated (Phase 1 Preview)"
        description="Your entries passed client-side Zod validation. Database submission will be connected in Phase 2."
        footer={
          <>
            <Button variant="outline" onClick={() => setPreviewModalOpen(false)}>
              Continue Editing
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setPreviewModalOpen(false);
                handleReset();
              }}
            >
              Done &amp; Clear Form
            </Button>
          </>
        }
      >
        <div className="space-y-4 text-sm">
          <div className="rounded-[var(--radius-md)] border border-[var(--color-success-border)] bg-[var(--color-success-bg)] p-3 text-xs text-[var(--color-success)] font-medium">
            Schema validation passed cleanly. No backend record was created (Phase 1 scope).
          </div>
          <dl className="grid grid-cols-1 gap-3 text-xs">
            <div className="border-b border-[var(--color-border)] pb-2">
              <dt className="font-semibold text-[var(--color-text-secondary)]">Title</dt>
              <dd className="mt-0.5 font-medium text-[var(--color-navy)]">{title}</dd>
            </div>
            <div className="grid grid-cols-2 gap-3 border-b border-[var(--color-border)] pb-2">
              <div>
                <dt className="font-semibold text-[var(--color-text-secondary)]">Category</dt>
                <dd className="mt-0.5 text-[var(--color-navy)]">
                  {selectedCategoryObj?.name}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--color-text-secondary)]">Severity</dt>
                <dd className="mt-0.5 capitalize text-[var(--color-navy)]">{severity}</dd>
              </div>
            </div>
            <div className="border-b border-[var(--color-border)] pb-2">
              <dt className="font-semibold text-[var(--color-text-secondary)]">Ward &amp; Address</dt>
              <dd className="mt-0.5 text-[var(--color-navy)]">
                {selectedWardObj?.name} — {address}
              </dd>
            </div>
            <div className="border-b border-[var(--color-border)] pb-2">
              <dt className="font-semibold text-[var(--color-text-secondary)]">Pinned Map Coordinates</dt>
              <dd className="mt-0.5 font-mono text-[var(--color-navy)] tabular-nums">
                {pickedCoordinates
                  ? formatCoordinates(pickedCoordinates)
                  : "No map pin attached (ward-level reference only)"}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-text-secondary)]">Visibility</dt>
              <dd className="mt-0.5 text-[var(--color-navy)]">
                {isAnonymous ? "Anonymous reporter" : "Standard reporter"} •{" "}
                {isPublic ? "Public listing" : "Private to reviewers"}
              </dd>
            </div>
          </dl>
        </div>
      </Modal>
    </div>
  );
}

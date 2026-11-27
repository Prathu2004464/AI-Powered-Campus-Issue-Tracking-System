
import { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
  FileText,
  MapPin,
  Sparkles,
  Send,
  Loader2,
  Camera,
  Info,
} from "lucide-react";

import { createIssue } from "../../api/issueApi";
import { analyzeIssue, analyzeImage } from "../../api/aiApi";

import {
  getBuildings,
  getFloors,
  getRooms,
  Building,
  Floor,
  Room,
} from "../../api/locationApi";

import { CreateIssuePayload } from "../../types/issue";
import { CATEGORIES, DEPARTMENTS } from "../../utils/constants";

import DuplicateWarningModal from "./DuplicateWarningModal";
import ImageUploader from "./ImageUploader";

/* ========================================
   SHARED FORM STYLES
======================================== */

const fieldClass =
  "ct-input w-full min-w-0 disabled:cursor-not-allowed disabled:opacity-50 dark:[color-scheme:dark]";

const labelClass =
  "mb-2 block text-sm font-medium";

const sectionClass =
  "space-y-5 border-b border-[var(--ct-border)] pb-6";

const fieldStyle = {
  backgroundColor: "var(--ct-background)",
  color: "var(--ct-text)",
  borderColor: "var(--ct-border)",
};

const optionStyle = {
  backgroundColor: "var(--ct-surface)",
  color: "var(--ct-text)",
};

const iconStyle = {
  backgroundColor: "var(--ct-active)",
  borderColor: "var(--ct-border)",
  color: "var(--ct-muted)",
};

/* ========================================
   MAIN COMPONENT
======================================== */

export default function RaiseIssueForm() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateIssuePayload>({
    defaultValues: {
      title: "",
      description: "",
      roomId: "",
      category: "",
      department: "",
      priority: "LOW",
      tags: [],
    },
  });

  /* ========================================
     LOCATION STATES
  ======================================== */

  const [buildings, setBuildings] =
    useState<Building[]>([]);

  const [floors, setFloors] =
    useState<Floor[]>([]);

  const [rooms, setRooms] =
    useState<Room[]>([]);

  const [selectedBuilding, setSelectedBuilding] =
    useState("");

  const [selectedFloor, setSelectedFloor] =
    useState("");

  /* ========================================
     AI AND SUBMISSION STATES
  ======================================== */

  const [analyzing, setAnalyzing] =
    useState(false);

  const [analyzingImage, setAnalyzingImage] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [imageFile, setImageFile] =
    useState<File | null>(null);

  /* ========================================
     DUPLICATE ISSUE STATES
  ======================================== */

  const [duplicate, setDuplicate] = useState<{
    matchedIssueId: string | null;
    confidence: number;
    reason: string;
  } | null>(null);

  const [pendingData, setPendingData] =
    useState<CreateIssuePayload | null>(null);

  const [pendingImageFile, setPendingImageFile] =
    useState<File | null>(null);

  const description = watch("description");

  /* ========================================
     LOAD BUILDINGS
  ======================================== */

  useEffect(() => {
    getBuildings()
      .then(setBuildings)
      .catch(() =>
        toast.error("Unable to load buildings")
      );
  }, []);

  /* ========================================
     LOAD FLOORS
  ======================================== */

  useEffect(() => {
    let active = true;

    setFloors([]);
    setRooms([]);

    if (selectedBuilding) {
      getFloors(selectedBuilding)
        .then((data) => {
          if (active) {
            setFloors(data);
          }
        })
        .catch(() => {
          if (active) {
            toast.error("Unable to load floors");
          }
        });
    }

    return () => {
      active = false;
    };
  }, [selectedBuilding]);

  /* ========================================
     LOAD ROOMS
  ======================================== */

  useEffect(() => {
    let active = true;

    setRooms([]);

    if (selectedFloor) {
      getRooms(selectedFloor)
        .then((data) => {
          if (active) {
            setRooms(data);
          }
        })
        .catch(() => {
          if (active) {
            toast.error("Unable to load rooms");
          }
        });
    }

    return () => {
      active = false;
    };
  }, [selectedFloor]);

  /* ========================================
     AI DESCRIPTION ANALYSIS
  ======================================== */

  useEffect(() => {
    let active = true;

    setAnalyzing(false);

    if (!description || description.length < 20) {
      return;
    }

    const timer = setTimeout(async () => {
      setAnalyzing(true);

      try {
        const result =
          await analyzeIssue(description);

        if (!active) return;

        if (result.category) {
          setValue("category", result.category);
        }

        if (result.priority) {
          setValue("priority", result.priority);
        }

        if (result.department) {
          setValue("department", result.department);
        }

        if (result.tags?.length) {
          setValue("tags", result.tags);
        }

        toast.success("AI suggestions updated", {
          duration: 2000,
        });
      } catch {
        // Manual reporting remains available.
      } finally {
        if (active) {
          setAnalyzing(false);
        }
      }
    }, 900);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [description, setValue]);

  /* ========================================
     IMAGE SELECTION
  ======================================== */

  const handleImageSelect = useCallback(
    (file: File, _base64: string) => {
      setImageFile(file);
    },
    []
  );

  const handleImageRemove = useCallback(() => {
    setImageFile(null);
  }, []);

  /* ========================================
     AI IMAGE ANALYSIS
  ======================================== */

  const handleAnalyzeImage = useCallback(
    async (file: File) => {
      setAnalyzingImage(true);

      try {
        const result = await analyzeImage(file);

        if (result.category) {
          setValue("category", result.category);
        }

        if (result.priority) {
          setValue("priority", result.priority);
        }

        if (result.department) {
          setValue("department", result.department);
        }

        if (result.tags?.length) {
          setValue("tags", result.tags);
        }

        if (result.descriptionHint && !description) {
          setValue(
            "description",
            result.descriptionHint
          );
        }

        toast.success(
          "Image analyzed successfully!"
        );
      } catch {
        toast.error(
          "Image analysis failed. Describe the issue manually."
        );
      } finally {
        setAnalyzingImage(false);
      }
    },
    [setValue, description]
  );

  /* ========================================
     SUBMIT ISSUE
  ======================================== */

  const onSubmit = async (
    data: CreateIssuePayload
  ) => {
    setSubmitting(true);

    try {
      const result = await createIssue(
        data,
        imageFile
      );

      if (result?.isDuplicate) {
        setPendingData(data);
        setPendingImageFile(imageFile);

        setDuplicate({
          matchedIssueId: result.matchedIssueId,
          confidence: result.confidence,
          reason: result.reason,
        });

        return;
      }

      toast.success(
        "Issue raised successfully!"
      );

      navigate("/my-issues");
    } catch (err: unknown) {
      const message =
        (
          err as {
            response?: {
              data?: {
                message?: string;
              };
            };
          }
        )?.response?.data?.message ||
        "Failed to create issue";

      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  /* ========================================
     FORCE CREATE DUPLICATE ISSUE
  ======================================== */

  const handleForceCreate = async () => {
    if (!pendingData || submitting) return;

    setSubmitting(true);

    try {
      await createIssue(
        {
          ...pendingData,
          forceCreate: true,
        },
        pendingImageFile
      );

      toast.success(
        "Issue raised successfully!"
      );

      navigate("/my-issues");
    } catch {
      toast.error("Failed to create issue");
    } finally {
      setSubmitting(false);
      setDuplicate(null);
    }
  };

  /* ========================================
     FORM INTERFACE
  ======================================== */

  return (
    <>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6"
        style={{
          color: "var(--ct-text)",
        }}
      >
        {/* ========================================
            SECTION 01 — ISSUE DETAILS
        ======================================== */}

        <section className={sectionClass}>

          {/* Section header */}

          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
              style={iconStyle}
            >
              <FileText
                size={19}
                strokeWidth={1.7}
              />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold">
                Issue details
              </h2>

              <p className="ct-muted mt-1 text-xs">
                Provide information about the campus problem.
              </p>
            </div>

            <span className="ct-muted font-mono text-xs">
              01
            </span>
          </div>

          {/* Issue title */}

          <div>
            <label
              htmlFor="issue-title"
              className={labelClass}
            >
              Issue title{" "}

              <span className="text-red-500">
                *
              </span>
            </label>

            <input
              id="issue-title"
              placeholder="e.g. Broken fan in Room 101"
              className={fieldClass}
              style={{
                ...fieldStyle,
                borderColor: errors.title
                  ? "var(--ct-danger)"
                  : "var(--ct-border)",
              }}
              {...register("title", {
                required: "Title is required",
                minLength: {
                  value: 5,
                  message:
                    "Enter at least 5 characters",
                },
              })}
            />

            {errors.title && (
              <p className="mt-2 text-xs text-red-500">
                {errors.title.message}
              </p>
            )}
          </div>

          {/* ========================================
              IMAGE UPLOAD
          ======================================== */}

          <div>
            <div className="mb-3 flex items-center gap-2">
              <Camera
                size={16}
                strokeWidth={1.7}
                className="ct-muted"
              />

              <h3 className="text-sm font-medium">
                Supporting image
              </h3>

              <span className="ct-muted ml-auto text-xs">
                Optional
              </span>
            </div>

            <div
              className="rounded-lg border border-dashed p-3"
              style={{
                backgroundColor:
                  "var(--ct-background)",

                borderColor:
                  "var(--ct-border)",
              }}
            >
              <ImageUploader
                onImageSelect={handleImageSelect}
                onRemove={handleImageRemove}
                onAnalyze={handleAnalyzeImage}
                analyzing={analyzingImage}
              />
            </div>
          </div>

          {/* ========================================
              DESCRIPTION
          ======================================== */}

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="issue-description"
                className={labelClass}
              >
                Description{" "}

                <span className="text-red-500">
                  *
                </span>
              </label>

              {analyzing && (
                <span
                  className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium"
                  style={{
                    color: "var(--ct-primary)",
                  }}
                >
                  <Loader2
                    size={13}
                    className="animate-spin"
                  />

                  AI analyzing...
                </span>
              )}
            </div>

            <textarea
              id="issue-description"
              rows={5}
              placeholder="Describe what happened, where the problem is and how it affects you..."
              className={`${fieldClass} resize-y`}
              style={{
                ...fieldStyle,
                borderColor: errors.description
                  ? "var(--ct-danger)"
                  : "var(--ct-border)",
              }}
              {...register("description", {
                required:
                  "Description is required",

                minLength: {
                  value: 20,
                  message:
                    "Enter at least 20 characters",
                },
              })}
            />

            <div className="mt-2 flex flex-wrap justify-between gap-2">
              <p className="ct-muted text-xs">
                Minimum 20 characters for AI analysis.
              </p>

              <span className="ct-muted text-xs tabular-nums">
                {description?.length || 0} characters
              </span>
            </div>

            {errors.description && (
              <p className="mt-2 text-xs text-red-500">
                {errors.description.message}
              </p>
            )}
          </div>
        </section>

        {/* ========================================
            SECTION 02 — CAMPUS LOCATION
        ======================================== */}

        <section className={sectionClass}>

          {/* Section header */}

          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
              style={iconStyle}
            >
              <MapPin
                size={19}
                strokeWidth={1.7}
              />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold">
                Campus location
              </h2>

              <p className="ct-muted mt-1 text-xs">
                Specify where the issue is located.
              </p>
            </div>

            <span className="ct-muted font-mono text-xs">
              02
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">

            {/* BUILDING */}

            <div className="min-w-0">
              <label
                htmlFor="building"
                className={labelClass}
              >
                Building{" "}

                <span className="text-red-500">
                  *
                </span>
              </label>

              <select
                id="building"
                className={fieldClass}
                style={fieldStyle}
                value={selectedBuilding}
                required
                onChange={(e) => {
                  setSelectedBuilding(
                    e.target.value
                  );

                  setSelectedFloor("");
                  setValue("roomId", "");
                }}
              >
                <option
                  value=""
                  style={optionStyle}
                >
                  Select building
                </option>

                {buildings.map((building) => (
                  <option
                    key={building.id}
                    value={building.id}
                    style={optionStyle}
                  >
                    {building.name}
                  </option>
                ))}
              </select>
            </div>

            {/* FLOOR */}

            <div className="min-w-0">
              <label
                htmlFor="floor"
                className={labelClass}
              >
                Floor{" "}

                <span className="text-red-500">
                  *
                </span>
              </label>

              <select
                id="floor"
                className={fieldClass}
                style={fieldStyle}
                value={selectedFloor}
                disabled={!selectedBuilding}
                required
                onChange={(e) => {
                  setSelectedFloor(
                    e.target.value
                  );

                  setValue("roomId", "");
                }}
              >
                <option
                  value=""
                  style={optionStyle}
                >
                  Select floor
                </option>

                {floors.map((floor) => (
                  <option
                    key={floor.id}
                    value={floor.id}
                    style={optionStyle}
                  >
                    Floor {floor.number}
                  </option>
                ))}
              </select>
            </div>

            {/* ROOM */}

            <div className="min-w-0">
              <label
                htmlFor="room"
                className={labelClass}
              >
                Room{" "}

                <span className="text-red-500">
                  *
                </span>
              </label>

              <select
                id="room"
                className={fieldClass}
                style={{
                  ...fieldStyle,

                  borderColor: errors.roomId
                    ? "var(--ct-danger)"
                    : "var(--ct-border)",
                }}
                disabled={!selectedFloor}
                {...register("roomId", {
                  required:
                    "Please select a room",
                })}
              >
                <option
                  value=""
                  style={optionStyle}
                >
                  Select room
                </option>

                {rooms.map((room) => (
                  <option
                    key={room.id}
                    value={room.id}
                    style={optionStyle}
                  >
                    {room.number}
                  </option>
                ))}
              </select>

              {errors.roomId && (
                <p className="mt-2 text-xs text-red-500">
                  {errors.roomId.message}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* ========================================
            SECTION 03 — SMART CLASSIFICATION
        ======================================== */}

        <section className={sectionClass}>

          {/* Section header */}

          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
              style={{
                ...iconStyle,
                color: "var(--ct-primary)",
              }}
            >
              <Sparkles
                size={19}
                strokeWidth={1.7}
              />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold">
                Smart classification
              </h2>

              <p className="ct-muted mt-1 text-xs">
                Review and edit AI-generated suggestions.
              </p>
            </div>

            <span className="ct-muted font-mono text-xs">
              03
            </span>
          </div>

          {/* AI information */}

          <div
            className="flex items-start gap-3 rounded-lg border p-3"
            style={{
              backgroundColor:
                "var(--ct-surface-hover)",

              borderColor:
                "var(--ct-border)",
            }}
          >
            <Info
              size={16}
              strokeWidth={1.7}
              className="mt-0.5 shrink-0"
              style={{
                color: "var(--ct-primary)",
              }}
            />

            <p className="ct-muted text-xs leading-5">
              Campus AI automatically suggests these
              fields using your description or image.
              You can modify the suggestions manually.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">

            {/* CATEGORY */}

            <div className="min-w-0">
              <label
                htmlFor="category"
                className={labelClass}
              >
                Category
              </label>

              <select
                id="category"
                className={`${fieldClass} capitalize`}
                style={fieldStyle}
                {...register("category")}
              >
                <option
                  value=""
                  style={optionStyle}
                >
                  Select category
                </option>

                {CATEGORIES.map((category) => (
                  <option
                    key={category}
                    value={category}
                    style={optionStyle}
                  >
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* PRIORITY */}

            <div className="min-w-0">
              <label
                htmlFor="priority"
                className={labelClass}
              >
                Priority
              </label>

              <select
                id="priority"
                className={fieldClass}
                style={fieldStyle}
                {...register("priority")}
              >
                <option
                  value="LOW"
                  style={optionStyle}
                >
                  Low priority
                </option>

                <option
                  value="MEDIUM"
                  style={optionStyle}
                >
                  Medium priority
                </option>

                <option
                  value="HIGH"
                  style={optionStyle}
                >
                  High priority
                </option>
              </select>
            </div>

            {/* DEPARTMENT */}

            <div className="min-w-0 sm:col-span-2">
              <label
                htmlFor="department"
                className={labelClass}
              >
                Department
              </label>

              <select
                id="department"
                className={`${fieldClass} capitalize`}
                style={fieldStyle}
                {...register("department")}
              >
                <option
                  value=""
                  style={optionStyle}
                >
                  Select department
                </option>

                {DEPARTMENTS.map((department) => (
                  <option
                    key={department}
                    value={department}
                    style={optionStyle}
                  >
                    {department}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* ========================================
            FORM ACTIONS
        ======================================== */}

        <div className="space-y-4">
          <p className="ct-muted text-xs leading-5">
            Please review your issue details and
            location before submitting.
          </p>

          <div className="flex flex-wrap items-center justify-end gap-3">

            {/* CANCEL BUTTON */}

            <button
              type="button"
              disabled={submitting}
              onClick={() => navigate("/student")}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-[var(--ct-surface-hover)] disabled:cursor-not-allowed disabled:opacity-50"
              style={{
                color: "var(--ct-text)",
                borderColor: "var(--ct-border)",
              }}
            >
              Cancel
            </button>

            {/* SUBMIT BUTTON */}

            <button
              type="submit"
              disabled={
                submitting ||
                analyzing ||
                analyzingImage
              }
              className="ct-primary-button min-h-10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              ) : (
                <Send
                  size={16}
                  strokeWidth={1.8}
                />
              )}

              {submitting
                ? "Submitting issue..."
                : "Submit issue"}
            </button>
          </div>
        </div>
      </form>

      {/* ========================================
          DUPLICATE WARNING MODAL
      ======================================== */}

      <DuplicateWarningModal
        isOpen={!!duplicate}
        matchedIssueId={
          duplicate?.matchedIssueId ?? null
        }
        confidence={
          duplicate?.confidence ?? 0
        }
        reason={
          duplicate?.reason ?? ""
        }
        onCreateAnyway={handleForceCreate}
        onClose={() => setDuplicate(null)}
      />
    </>
  );
}

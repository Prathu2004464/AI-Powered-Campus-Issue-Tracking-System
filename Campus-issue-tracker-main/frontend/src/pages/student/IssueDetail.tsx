
import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  FileText,
  MapPin,
  Building2,
  CalendarDays,
  Tag,
  UserRound,
  Clock3,
  CheckCircle2,
  Circle,
  Activity,
  MessageSquare,
  Maximize2,
  Minimize2,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
} from "lucide-react";

import { getIssueById } from "../../api/issueApi";
import { getIssueLogs } from "../../api/commentApi";
import type { IssueLog } from "../../api/commentApi";

import { useFetch } from "../../hooks/useFetch";

import DashboardLayout from "../../components/layout/DashboardLayout";
import Loader from "../../components/common/Loader";
import IssueTimeline from "../../components/common/IssueTimeline";
import CommentsSection from "../../components/common/CommentsSection";

import { formatDateTime } from "../../utils/formatters";

/* ========================================
   STATUS CONFIGURATION
======================================== */

const statusStyles = {
  OPEN: {
    label: "Open",
    color: "var(--ct-info)",
    progress: 1,
  },

  IN_PROGRESS: {
    label: "In progress",
    color: "var(--ct-warning)",
    progress: 2,
  },

  RESOLVED: {
    label: "Resolved",
    color: "var(--ct-success)",
    progress: 3,
  },
};

const priorityStyles = {
  LOW: {
    label: "Low priority",
    color: "var(--ct-success)",
  },

  MEDIUM: {
    label: "Medium priority",
    color: "var(--ct-warning)",
  },

  HIGH: {
    label: "High priority",
    color: "var(--ct-danger)",
  },
};

/* ========================================
   SHARED STYLES
======================================== */

const sectionHeader =
  "flex items-center gap-2.5 border-b border-[var(--ct-border)] pb-4";

const labelClass =
  "ct-muted text-xs font-medium";

const valueClass =
  "mt-1.5 break-words text-sm font-medium";

/* ========================================
   MAIN COMPONENT
======================================== */

export default function IssueDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: issue,
    loading,
    error,
  } = useFetch(() => getIssueById(id!));

  const [logs, setLogs] = useState<IssueLog[]>([]);

  const [logsLoading, setLogsLoading] =
    useState(true);

  const [logsError, setLogsError] =
    useState(false);

  const [imageExpanded, setImageExpanded] =
    useState(false);

  /* ========================================
     FETCH ACTIVITY LOGS
  ======================================== */

  const fetchLogs = useCallback(() => {
    if (!id) return;

    setLogsLoading(true);
    setLogsError(false);

    getIssueLogs(id)
      .then(setLogs)
      .catch(() => {
        setLogsError(true);
      })
      .finally(() => {
        setLogsLoading(false);
      });
  }, [id]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  useEffect(() => {
    setImageExpanded(false);
  }, [id]);

  /* ========================================
     ISSUE INFORMATION
  ======================================== */

  const status = issue
    ? statusStyles[issue.status] ?? statusStyles.OPEN
    : statusStyles.OPEN;

  const priority = issue
    ? priorityStyles[issue.priority] ?? priorityStyles.LOW
    : priorityStyles.LOW;

  const location = [
    issue?.room?.floor?.building?.name,

    issue?.room?.floor
      ? `Floor ${issue.room.floor.number}`
      : null,

    issue?.room
      ? `Room ${issue.room.number}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const stages = [
    "Submitted",
    "In progress",
    "Resolved",
  ];

  return (
    <DashboardLayout>
      <div
        className="mx-auto max-w-7xl space-y-6"
        style={{ color: "var(--ct-text)" }}
      >
        {/* ========================================
            PAGE HEADER
        ======================================== */}

        <header className="space-y-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="ct-muted inline-flex cursor-pointer items-center gap-2 text-xs font-medium transition-colors hover:!text-[var(--ct-text)]"
          >
            <ArrowLeft
              size={16}
              strokeWidth={1.8}
            />

            Back to issues
          </button>

          <div className="ct-muted flex flex-wrap items-center gap-2 text-xs">
            <span>Workspace</span>

            <span>/</span>

            <span>My issues</span>

            <span>/</span>

            <span style={{ color: "var(--ct-text)" }}>
              {issue
                ? `#${issue.id.slice(0, 8).toUpperCase()}`
                : "Issue details"}
            </span>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="break-words text-2xl font-semibold tracking-tight">
                {issue?.title || "Issue details"}
              </h1>

              <p className="ct-muted mt-1 text-sm">
                View issue information and resolution activity.
              </p>
            </div>

            {issue && (
              <div className="flex flex-wrap items-center gap-2">

                {/* STATUS BADGE */}

                <span
                  className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium"
                  style={{
                    color: status.color,

                    backgroundColor:
                      `color-mix(in srgb, ${status.color} 8%, transparent)`,

                    borderColor:
                      `color-mix(in srgb, ${status.color} 20%, transparent)`,
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: status.color,
                    }}
                  />

                  {status.label}
                </span>

                {/* PRIORITY BADGE */}

                <span
                  className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium"
                  style={{
                    color: priority.color,

                    backgroundColor:
                      `color-mix(in srgb, ${priority.color} 8%, transparent)`,

                    borderColor:
                      `color-mix(in srgb, ${priority.color} 20%, transparent)`,
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: priority.color,
                    }}
                  />

                  {priority.label}
                </span>
              </div>
            )}
          </div>
        </header>

        {/* ========================================
            LOADING AND ERROR STATES
        ======================================== */}

        {loading && <Loader />}

        {error && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-500"
          >
            <AlertCircle
              size={18}
              className="shrink-0"
            />

            {error}
          </div>
        )}

        {!loading && !error && issue && (
          <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">

            {/* ========================================
                MAIN CONTENT
            ======================================== */}

            <div className="min-w-0 space-y-5">

              {/* ========================================
                  ISSUE OVERVIEW
              ======================================== */}

              <section className="ct-surface p-5 md:p-6">
                <div className={sectionHeader}>
                  <FileText
                    size={18}
                    strokeWidth={1.7}
                    className="ct-muted"
                  />

                  <h2 className="text-sm font-semibold">
                    Issue overview
                  </h2>
                </div>

                {/* DESCRIPTION */}

                <div className="py-5">
                  <p className={labelClass}>
                    Description
                  </p>

                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7">
                    {issue.description}
                  </p>
                </div>

                {/* ========================================
                    SUPPORTING IMAGE
                ======================================== */}

                {issue.imageUrl && (
                  <div className="border-t border-[var(--ct-border)] pt-5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">

                      <div className="flex items-center gap-2">
                        <ImageIcon
                          size={16}
                          strokeWidth={1.7}
                          className="ct-muted"
                        />

                        <h3 className="text-sm font-medium">
                          Supporting image
                        </h3>
                      </div>

                      <button
                        type="button"
                        aria-expanded={imageExpanded}
                        onClick={() =>
                          setImageExpanded((prev) => !prev)
                        }
                        className="ct-muted inline-flex cursor-pointer items-center gap-1.5 text-xs hover:!text-[var(--ct-text)]"
                      >
                        {imageExpanded ? (
                          <Minimize2 size={14} />
                        ) : (
                          <Maximize2 size={14} />
                        )}

                        {imageExpanded
                          ? "Collapse"
                          : "Expand image"}
                      </button>
                    </div>

                    <button
                      type="button"
                      aria-label={
                        imageExpanded
                          ? "Collapse issue image"
                          : "Expand issue image"
                      }
                      aria-expanded={imageExpanded}
                      onClick={() =>
                        setImageExpanded((prev) => !prev)
                      }
                      className="block w-full cursor-pointer overflow-hidden rounded-lg border"
                      style={{
                        backgroundColor:
                          "var(--ct-background)",

                        borderColor:
                          "var(--ct-border)",
                      }}
                    >
                      <img
                        src={issue.imageUrl}
                        alt={`Supporting image for ${issue.title}`}
                        className={`block w-full ${
                          imageExpanded
                            ? "max-h-none object-contain"
                            : "max-h-80 object-cover"
                        }`}
                      />
                    </button>

                    <p className="ct-muted mt-2 text-xs">
                      Click the image to expand or collapse it.
                    </p>
                  </div>
                )}

                {/* ========================================
                    ISSUE TAGS
                ======================================== */}

                {!!issue.tags?.length && (
                  <div className="mt-5 border-t border-[var(--ct-border)] pt-5">
                    <div className="mb-3 flex items-center gap-2">
                      <Tag
                        size={15}
                        strokeWidth={1.7}
                        className="ct-muted"
                      />

                      <h3 className="text-sm font-medium">
                        Tags
                      </h3>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {issue.tags.map((tag, index) => (
                        <span
                          key={`${tag}-${index}`}
                          className="ct-muted rounded-md border px-2.5 py-1 text-xs"
                          style={{
                            backgroundColor:
                              "var(--ct-surface-hover)",

                            borderColor:
                              "var(--ct-border)",
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* ========================================
                  ACTIVITY TIMELINE
              ======================================== */}

              <section className="ct-surface p-5 md:p-6">
                <div className={sectionHeader}>
                  <Activity
                    size={18}
                    strokeWidth={1.7}
                    className="ct-muted"
                  />

                  <div>
                    <h2 className="text-sm font-semibold">
                      Activity timeline
                    </h2>

                    <p className="ct-muted mt-1 text-xs">
                      Track the history of this issue.
                    </p>
                  </div>
                </div>

                <div className="pt-5">
                  {logsLoading ? (
                    <div className="ct-muted flex items-center gap-2 py-4 text-sm">
                      <Loader2
                        size={16}
                        className="animate-spin"
                      />

                      Loading timeline...
                    </div>
                  ) : logsError ? (
                    <div className="space-y-3 py-4">
                      <p className="ct-muted text-sm">
                        Unable to load issue activity.
                      </p>

                      <button
                        type="button"
                        onClick={fetchLogs}
                        className="cursor-pointer text-xs font-medium hover:underline"
                        style={{
                          color: "var(--ct-primary)",
                        }}
                      >
                        Try again
                      </button>
                    </div>
                  ) : (
                    <IssueTimeline logs={logs} />
                  )}
                </div>
              </section>

              {/* ========================================
                  COMMENTS
              ======================================== */}

              <section className="ct-surface p-5 md:p-6">
                <div className={sectionHeader}>
                  <MessageSquare
                    size={18}
                    strokeWidth={1.7}
                    className="ct-muted"
                  />

                  <div>
                    <h2 className="text-sm font-semibold">
                      Comments
                    </h2>

                    <p className="ct-muted mt-1 text-xs">
                      Communicate about this campus issue.
                    </p>
                  </div>
                </div>

                <div className="pt-5">
                  <CommentsSection issueId={issue.id} />
                </div>
              </section>
            </div>

            {/* ========================================
                INFORMATION SIDEBAR
            ======================================== */}

            <aside className="min-w-0 space-y-5">

              {/* ========================================
                  ISSUE INFORMATION
              ======================================== */}

              <section className="ct-surface p-4">
                <div className={sectionHeader}>
                  <FileText
                    size={17}
                    strokeWidth={1.7}
                    className="ct-muted"
                  />

                  <h2 className="text-sm font-semibold">
                    Issue information
                  </h2>
                </div>

                <div className="space-y-5 pt-5">

                  {/* ISSUE ID */}

                  <div>
                    <p className={labelClass}>
                      Issue ID
                    </p>

                    <p className="mt-1.5 font-mono text-sm">
                      #{issue.id.slice(0, 8).toUpperCase()}
                    </p>
                  </div>

                  {/* STATUS */}

                  <div>
                    <p className={labelClass}>
                      Status
                    </p>

                    <div className="mt-2 flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: status.color,
                        }}
                      />

                      <span
                        className="text-sm font-medium"
                        style={{
                          color: status.color,
                        }}
                      >
                        {status.label}
                      </span>
                    </div>
                  </div>

                  {/* PRIORITY */}

                  <div>
                    <p className={labelClass}>
                      Priority
                    </p>

                    <div className="mt-2 flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: priority.color,
                        }}
                      />

                      <span
                        className="text-sm font-medium"
                        style={{
                          color: priority.color,
                        }}
                      >
                        {priority.label}
                      </span>
                    </div>
                  </div>

                  {/* CATEGORY */}

                  <div>
                    <p className={labelClass}>
                      Category
                    </p>

                    <p className={`${valueClass} capitalize`}>
                      {issue.category || "Not specified"}
                    </p>
                  </div>

                  {/* DEPARTMENT */}

                  <div>
                    <div className="flex items-center gap-1.5">
                      <Building2
                        size={14}
                        className="ct-muted"
                      />

                      <p className={labelClass}>
                        Department
                      </p>
                    </div>

                    <p className={`${valueClass} capitalize`}>
                      {issue.department || "Not assigned"}
                    </p>
                  </div>

                  {/* LOCATION */}

                  <div>
                    <div className="flex items-center gap-1.5">
                      <MapPin
                        size={14}
                        className="ct-muted"
                      />

                      <p className={labelClass}>
                        Campus location
                      </p>
                    </div>

                    <p className={`${valueClass} leading-6`}>
                      {location || "Location unavailable"}
                    </p>
                  </div>

                  {/* REPORTED DATE */}

                  <div>
                    <div className="flex items-center gap-1.5">
                      <CalendarDays
                        size={14}
                        className="ct-muted"
                      />

                      <p className={labelClass}>
                        Reported on
                      </p>
                    </div>

                    <p className={valueClass}>
                      {formatDateTime(issue.createdAt)}
                    </p>
                  </div>
                </div>
              </section>

              {/* ========================================
                  ASSIGNED STAFF
              ======================================== */}

              <section className="ct-surface p-4">
                <div className={sectionHeader}>
                  <UserRound
                    size={17}
                    strokeWidth={1.7}
                    className="ct-muted"
                  />

                  <h2 className="text-sm font-semibold">
                    Assigned staff
                  </h2>
                </div>

                {issue.assignment ? (
                  <div className="space-y-4 pt-5">

                    <div className="flex items-start gap-3">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
                        style={{
                          backgroundColor:
                            "var(--ct-active)",

                          borderColor:
                            "var(--ct-border)",

                          color:
                            "var(--ct-muted)",
                        }}
                      >
                        <UserRound
                          size={20}
                          strokeWidth={1.7}
                        />
                      </div>

                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold">
                          {issue.assignment.staff.name}
                        </p>

                        <p className="ct-muted mt-1 break-all text-xs">
                          {issue.assignment.staff.email}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-[var(--ct-border)] pt-3">
                      <p className={labelClass}>
                        Assigned on
                      </p>

                      <p className="mt-1.5 text-xs">
                        {formatDateTime(
                          issue.assignment.assignedAt
                        )}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center px-2 py-6 text-center">
                    <div
                      className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border"
                      style={{
                        backgroundColor:
                          "var(--ct-active)",

                        borderColor:
                          "var(--ct-border)",
                      }}
                    >
                      <Clock3
                        size={20}
                        strokeWidth={1.7}
                        className="ct-muted"
                      />
                    </div>

                    <p className="text-sm font-medium">
                      Awaiting assignment
                    </p>

                    <p className="ct-muted mt-2 text-xs leading-5">
                      This issue has not yet been assigned
                      to a staff member.
                    </p>
                  </div>
                )}
              </section>

              {/* ========================================
                  RESOLUTION PROGRESS
              ======================================== */}

              <section className="ct-surface p-4">
                <div className={sectionHeader}>
                  <Activity
                    size={17}
                    strokeWidth={1.7}
                    className="ct-muted"
                  />

                  <h2 className="text-sm font-semibold">
                    Resolution progress
                  </h2>
                </div>

                {/* PROGRESS BAR */}

                <div
                  className="mt-5 grid grid-cols-3 gap-1.5"
                  role="progressbar"
                  aria-label="Resolution progress"
                  aria-valuemin={0}
                  aria-valuemax={3}
                  aria-valuenow={status.progress}
                  aria-valuetext={status.label}
                >
                  {[1, 2, 3].map((step) => (
                    <div
                      key={step}
                      className="h-1.5 rounded-full"
                      style={{
                        backgroundColor:
                          step <= status.progress
                            ? status.color
                            : "var(--ct-active)",
                      }}
                    />
                  ))}
                </div>

                {/* RESOLUTION STAGES */}

                <div className="mt-5 space-y-4">
                  {stages.map((stage, index) => {
                    const reached =
                      index + 1 <= status.progress;

                    const current =
                      index + 1 === status.progress;

                    return (
                      <div
                        key={stage}
                        className="flex items-center gap-3"
                      >
                        {reached ? (
                          <CheckCircle2
                            size={17}
                            strokeWidth={1.8}
                            style={{
                              color: status.color,
                            }}
                          />
                        ) : (
                          <Circle
                            size={17}
                            strokeWidth={1.7}
                            className="ct-muted"
                          />
                        )}

                        <span
                          className={`flex-1 text-xs ${
                            reached
                              ? "font-medium"
                              : "ct-muted"
                          }`}
                        >
                          {stage}
                        </span>

                        {current && (
                          <span
                            className="text-[10px] font-medium"
                            style={{
                              color: status.color,
                            }}
                          >
                            Current
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </aside>
          </div>
        )}

        {/* ========================================
            PAGE FOOTER
        ======================================== */}

        <footer
          className="flex flex-wrap items-center justify-between gap-2 border-t py-4"
          style={{
            borderColor: "var(--ct-border)",
          }}
        >
          <p className="ct-muted text-xs">
            CampusTrack · Campus Service Management
          </p>

          <p className="ct-muted text-xs">
            Student workspace
          </p>
        </footer>
      </div>
    </DashboardLayout>
  );
}

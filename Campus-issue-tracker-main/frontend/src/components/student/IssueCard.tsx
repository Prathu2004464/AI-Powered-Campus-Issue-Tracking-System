
import { Link } from "react-router-dom";

import {
  MapPin,
  CalendarDays,
  ArrowUpRight,
  ClipboardList,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Wifi,
  Zap,
  Droplets,
  Wrench,
  Monitor,
  Building2,
  Fan,
} from "lucide-react";

import { Issue } from "../../types/issue";
import { formatDate, truncate } from "../../utils/formatters";

/* ========================================
   STATUS CONFIGURATION
======================================== */

const statusStyles = {
  OPEN: {
    label: "Open",
    color: "var(--ct-info)",
    icon: AlertCircle,
    progress: 1,
  },

  IN_PROGRESS: {
    label: "In progress",
    color: "var(--ct-warning)",
    icon: Clock3,
    progress: 2,
  },

  RESOLVED: {
    label: "Resolved",
    color: "var(--ct-success)",
    icon: CheckCircle2,
    progress: 3,
  },
};

/* ========================================
   PRIORITY CONFIGURATION
======================================== */

const priorityStyles = {
  HIGH: {
    label: "High priority",
    color: "var(--ct-danger)",
  },

  MEDIUM: {
    label: "Medium priority",
    color: "var(--ct-warning)",
  },

  LOW: {
    label: "Low priority",
    color: "var(--ct-success)",
  },
};

/* ========================================
   CATEGORY ICONS
======================================== */

function getCategoryIcon(category: string | null) {
  const value = (category ?? "").toLowerCase();

  if (
    value.includes("wifi") ||
    value.includes("wi-fi") ||
    value.includes("network") ||
    value.includes("internet")
  ) {
    return Wifi;
  }

  if (value.includes("electric")) {
    return Zap;
  }

  if (
    value.includes("water") ||
    value.includes("plumb")
  ) {
    return Droplets;
  }

  if (
    value.includes("computer") ||
    value.includes("projector") ||
    value === "it"
  ) {
    return Monitor;
  }

  if (
    value.includes("hvac") ||
    value.includes("fan") ||
    value.includes("ventilation")
  ) {
    return Fan;
  }

  if (value.includes("infrastructure")) {
    return Building2;
  }

  if (value.includes("maintenance")) {
    return Wrench;
  }

  return ClipboardList;
}

/* ========================================
   ISSUE CARD
======================================== */

export default function IssueCard({
  issue,
}: {
  issue: Issue;
}) {
  const status =
    statusStyles[issue.status] ?? statusStyles.OPEN;

  const priority =
    priorityStyles[issue.priority] ?? priorityStyles.LOW;

  const CategoryIcon = getCategoryIcon(issue.category);
  const StatusIcon = status.icon;

  const location = [
    issue.room?.floor?.building?.name,

    issue.room?.floor
      ? `Floor ${issue.room.floor.number}`
      : null,

    issue.room
      ? `Room ${issue.room.number}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link
      to={`/issue/${issue.id}`}
      className="ct-surface group relative flex h-full min-w-0 flex-col overflow-hidden p-5 transition-colors duration-200 hover:!border-[var(--ct-primary)] focus-visible:outline-2 focus-visible:outline-[var(--ct-primary)]"
      style={{
        color: "var(--ct-text)",
        textDecoration: "none",
      }}
    >
      {/* TOP STATUS ACCENT */}

      <div
        className="absolute left-0 top-0 h-0.5 w-full"
        style={{
          backgroundColor: status.color,
        }}
      />

      {/* ========================================
          CARD HEADER
      ======================================== */}

      <div className="flex items-start gap-3">

        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border"
          style={{
            backgroundColor: "var(--ct-active)",
            borderColor: "var(--ct-border)",
            color: "var(--ct-muted)",
          }}
        >
          <CategoryIcon
            size={21}
            strokeWidth={1.7}
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="ct-muted text-xs font-medium capitalize">
            {issue.category || "General issue"}
          </p>

          <h3 className="mt-1 break-words text-base font-semibold leading-6">
            {issue.title}
          </h3>
        </div>

        <ArrowUpRight
          size={17}
          strokeWidth={1.7}
          className="ct-muted shrink-0 transition-colors group-hover:!text-[var(--ct-primary)]"
        />
      </div>

      {/* ========================================
          DESCRIPTION
      ======================================== */}

      <p className="ct-muted mt-4 min-h-12 break-words text-sm leading-6">
        {truncate(issue.description, 120)}
      </p>

      {/* ========================================
          STATUS AND PRIORITY
      ======================================== */}

      <div className="mt-3 flex flex-wrap items-center gap-2">

        {/* Status */}

        <span
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium"
          style={{
            color: status.color,

            backgroundColor:
              `color-mix(in srgb, ${status.color} 8%, transparent)`,

            borderColor:
              `color-mix(in srgb, ${status.color} 20%, transparent)`,
          }}
        >
          <StatusIcon
            size={13}
            strokeWidth={1.8}
          />

          {status.label}
        </span>

        {/* Priority */}

        <span
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium"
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

      {/* ========================================
          LOCATION AND INFORMATION
      ======================================== */}

      <div
        className="mt-5 space-y-3 rounded-lg border p-3"
        style={{
          backgroundColor: "var(--ct-background)",
          borderColor: "var(--ct-border)",
        }}
      >

        {/* Location */}

        <div className="ct-muted flex items-start gap-2.5 text-xs leading-5">
          <MapPin
            size={15}
            strokeWidth={1.7}
            className="mt-0.5 shrink-0"
          />

          <span>
            {location || "Location unavailable"}
          </span>
        </div>

        {/* Department */}

        {issue.department && (
          <div className="ct-muted flex items-start gap-2.5 text-xs leading-5">
            <Building2
              size={15}
              strokeWidth={1.7}
              className="mt-0.5 shrink-0"
            />

            <span className="capitalize">
              {issue.department}
            </span>
          </div>
        )}

        {/* Reported date */}

        <div className="ct-muted flex items-center gap-2.5 text-xs">
          <CalendarDays
            size={15}
            strokeWidth={1.7}
            className="shrink-0"
          />

          <span>
            Reported {formatDate(issue.createdAt)}
          </span>
        </div>
      </div>

      {/* ========================================
          RESOLUTION PROGRESS
      ======================================== */}

      <div className="mt-auto pt-5">

        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="ct-muted text-xs font-medium">
            Resolution stage
          </span>

          <span
            className="text-xs font-medium"
            style={{
              color: status.color,
            }}
          >
            {status.label}
          </span>
        </div>

        {/* Three-stage progress bar */}

        <div
          className="grid grid-cols-3 gap-1.5"
          role="progressbar"
          aria-label="Issue resolution stage"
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

        {/* Stage labels */}

        <div className="ct-muted mt-2 grid grid-cols-3 text-[10px]">
          <span>Submitted</span>

          <span className="text-center">
            In progress
          </span>

          <span className="text-right">
            Resolved
          </span>
        </div>
      </div>

      {/* ========================================
          CARD FOOTER
      ======================================== */}

      <div
        className="mt-5 flex items-center justify-between gap-2 border-t pt-4"
        style={{
          borderColor: "var(--ct-border)",
        }}
      >
        <span className="ct-muted font-mono text-xs">
          #{issue.id.slice(0, 8).toUpperCase()}
        </span>

        <span
          className="inline-flex items-center gap-1.5 text-xs font-medium group-hover:underline"
          style={{
            color: "var(--ct-primary)",
          }}
        >
          View details

          <ArrowUpRight
            size={14}
            strokeWidth={1.8}
          />
        </span>
      </div>
    </Link>
  );
}

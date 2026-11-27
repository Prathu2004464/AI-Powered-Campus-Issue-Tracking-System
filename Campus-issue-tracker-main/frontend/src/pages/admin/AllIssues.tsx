
import {
  useState,
  useMemo,
  useEffect,
} from "react";

import {
  ClipboardList,
  AlertCircle,
  Clock3,
  CheckCircle2,
  Search,
  RefreshCw,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  UserPlus,
  UserRound,
  ImageIcon,
  MapPin,
  X,
  SlidersHorizontal,
  ArrowLeft,
} from "lucide-react";

import { Link } from "react-router-dom";

import { getAllIssues } from "../../api/issueApi";
import { useFetch } from "../../hooks/useFetch";

import type {
  Issue,
  IssueStatus,
} from "../../types/issue";

import DashboardLayout from "../../components/layout/DashboardLayout";
import Loader from "../../components/common/Loader";
import AssignStaffModal from "../../components/admin/AssignStaffModal";

import { formatDate } from "../../utils/formatters";

/* ========================================
   TYPES
======================================== */

type StatusFilter = IssueStatus | "ALL";

type PriorityFilter =
  | "ALL"
  | "HIGH"
  | "MEDIUM"
  | "LOW";

type SortOption =
  | "newest"
  | "oldest"
  | "priority";

const PAGE_SIZE = 10;

/* ========================================
   SHARED STYLES
======================================== */

const cardClass =
  "rounded-lg border border-[var(--ct-border)] bg-[var(--ct-surface)]";

const buttonClass =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-[var(--ct-border)] px-3 py-2 text-xs font-medium transition-colors hover:bg-[var(--ct-surface-hover)] disabled:cursor-not-allowed disabled:opacity-40";

const selectClass =
  "w-full appearance-none rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)] py-2.5 pl-3 pr-9 text-sm text-[var(--ct-text)] outline-none focus:border-[var(--ct-primary)]";

/* ========================================
   STATUS STYLES
======================================== */

const STATUS_STYLES: Record<
  string,
  {
    label: string;
    color: string;
    dot: string;
  }
> = {
  OPEN: {
    label: "Open",
    color: "text-blue-600 dark:text-blue-400",
    dot: "bg-blue-500",
  },

  IN_PROGRESS: {
    label: "In progress",
    color: "text-amber-600 dark:text-amber-400",
    dot: "bg-amber-500",
  },

  RESOLVED: {
    label: "Resolved",
    color: "text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
};

/* ========================================
   PRIORITY STYLES
======================================== */

const PRIORITY_STYLES: Record<string, string> = {
  HIGH:
    "bg-red-500/10 text-red-600 dark:text-red-400",

  MEDIUM:
    "bg-amber-500/10 text-amber-600 dark:text-amber-400",

  LOW:
    "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
};

const PRIORITY_RANK: Record<string, number> = {
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

/* ========================================
   STATUS INDICATOR
======================================== */

function IssueStatusIndicator({
  status,
}: {
  status: string;
}) {
  const style = STATUS_STYLES[status] || {
    label: status.replace(/_/g, " "),
    color: "text-[var(--ct-muted)]",
    dot: "bg-zinc-500",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 whitespace-nowrap text-xs font-medium ${style.color}`}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`}
      />

      {style.label}
    </span>
  );
}

/* ========================================
   PRIORITY INDICATOR
======================================== */

function IssuePriorityIndicator({
  priority,
}: {
  priority: string;
}) {
  return (
    <span
      className={`inline-flex rounded-md px-2 py-1 text-[11px] font-medium capitalize ${
        PRIORITY_STYLES[priority] ||
        "bg-[var(--ct-active)] text-[var(--ct-muted)]"
      }`}
    >
      {priority.toLowerCase()}
    </span>
  );
}

/* ========================================
   LOCATION HELPER
======================================== */

function getLocation(issue: Issue) {
  const building =
    issue.room?.floor?.building?.name;

  const room = issue.room?.number;

  return [
    building,
    room ? `Room ${room}` : "",
  ]
    .filter(Boolean)
    .join(" / ") || "Not specified";
}

/* ========================================
   MAIN COMPONENT
======================================== */

export default function AllIssues() {
  const {
    data: issues,
    loading,
    error,
    refetch,
  } = useFetch(getAllIssues);

  const [filter, setFilter] =
    useState<StatusFilter>("ALL");

  const [priority, setPriority] =
    useState<PriorityFilter>("ALL");

  const [sort, setSort] =
    useState<SortOption>("newest");

  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);

  const [assigningIssue, setAssigningIssue] =
    useState<Issue | null>(null);

  const [viewingIssue, setViewingIssue] =
    useState<Issue | null>(null);

  const [imageModalUrl, setImageModalUrl] =
    useState<string | null>(null);

  /* ========================================
     STATISTICS
  ======================================== */

  const totalIssues = issues?.length ?? 0;

  const openIssues =
    issues?.filter(
      (issue) => issue.status === "OPEN"
    ).length ?? 0;

  const progressIssues =
    issues?.filter(
      (issue) => issue.status === "IN_PROGRESS"
    ).length ?? 0;

  const resolvedIssues =
    issues?.filter(
      (issue) => issue.status === "RESOLVED"
    ).length ?? 0;

  const statistics = [
    {
      label: "Total issues",
      value: totalIssues,
      icon: ClipboardList,
      filter: "ALL" as const,
      color: "text-[var(--ct-muted)]",
      bg: "bg-[var(--ct-active)]",
    },

    {
      label: "Open issues",
      value: openIssues,
      icon: AlertCircle,
      filter: "OPEN" as const,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-500/10",
    },

    {
      label: "In progress",
      value: progressIssues,
      icon: Clock3,
      filter: "IN_PROGRESS" as const,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-500/10",
    },

    {
      label: "Resolved",
      value: resolvedIssues,
      icon: CheckCircle2,
      filter: "RESOLVED" as const,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-500/10",
    },
  ];

  const filters: {
    label: string;
    value: StatusFilter;
    count: number;
  }[] = [
    {
      label: "All issues",
      value: "ALL",
      count: totalIssues,
    },

    {
      label: "Open",
      value: "OPEN",
      count: openIssues,
    },

    {
      label: "In progress",
      value: "IN_PROGRESS",
      count: progressIssues,
    },

    {
      label: "Resolved",
      value: "RESOLVED",
      count: resolvedIssues,
    },
  ];

  /* ========================================
     SEARCH, FILTER AND SORT
  ======================================== */

  const filtered = useMemo(() => {
    if (!issues) return [];

    const query = search.trim().toLowerCase();

    return issues
      .filter((issue) => {
        const matchesStatus =
          filter === "ALL" ||
          issue.status === filter;

        const matchesPriority =
          priority === "ALL" ||
          issue.priority === priority;

        const searchableText = [
          issue.title,
          issue.description,
          issue.category,
          issue.raisedBy?.name,
          issue.assignment?.staff?.name,
          issue.room?.floor?.building?.name,
          issue.room?.number,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        const matchesSearch =
          searchableText.includes(query);

        return (
          matchesStatus &&
          matchesPriority &&
          matchesSearch
        );
      })

      .sort((a, b) => {
        const dateA =
          new Date(a.createdAt).getTime();

        const dateB =
          new Date(b.createdAt).getTime();

        if (sort === "oldest") {
          return dateA - dateB;
        }

        if (sort === "priority") {
          const difference =
            (PRIORITY_RANK[b.priority] ?? 0) -
            (PRIORITY_RANK[a.priority] ?? 0);

          return difference || dateB - dateA;
        }

        return dateB - dateA;
      });
  }, [issues, filter, priority, search, sort]);

  /* ========================================
     PAGINATION
  ======================================== */

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  );

  const currentPage = Math.min(
    page,
    totalPages
  );

  const startIndex =
    (currentPage - 1) * PAGE_SIZE;

  const paginatedIssues = filtered.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const endIndex = Math.min(
    startIndex + PAGE_SIZE,
    filtered.length
  );

  /* ========================================
     RESET FILTERS
  ======================================== */

  const clearFilters = () => {
    setSearch("");
    setFilter("ALL");
    setPriority("ALL");
    setSort("newest");
    setPage(1);
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    filter !== "ALL" ||
    priority !== "ALL" ||
    sort !== "newest";

  /* ========================================
     MODAL KEYBOARD CONTROLS
  ======================================== */

  useEffect(() => {
    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (event.key !== "Escape") return;

      if (imageModalUrl) {
        setImageModalUrl(null);
      } else if (!assigningIssue) {
        setViewingIssue(null);
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [imageModalUrl, assigningIssue]);

  /* ========================================
     MAIN PAGE
  ======================================== */

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-6 text-[var(--ct-text)]">

        {/* ========================================
            PAGE HEADER
        ======================================== */}

        <header>

          <Link
            to="/admin"
            className="ct-muted mb-4 inline-flex items-center gap-2 text-xs font-medium transition-colors hover:!text-[var(--ct-text)]"
          >
            <ArrowLeft size={14} />

            Back to dashboard
          </Link>

          <div className="flex flex-wrap items-start justify-between gap-4">

            <div>
              <p className="mb-2 text-xs font-medium text-[var(--ct-primary)]">
                Admin Workspace / Issue Management
              </p>

              <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                All Issues
              </h1>

              <p className="ct-muted mt-2 text-sm leading-6">
                Manage, monitor and assign all reported
                campus issues.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void refetch()}
              disabled={loading}
              className={`${buttonClass} bg-[var(--ct-surface)]`}
            >
              <RefreshCw
                size={15}
                className={
                  loading ? "animate-spin" : ""
                }
              />

              Refresh
            </button>
          </div>
        </header>

        {/* ========================================
            STATISTICS CARDS
        ======================================== */}

        {!loading && !error && (
          <section className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">

            {statistics.map((stat) => {
              const Icon = stat.icon;

              const active =
                filter === stat.filter;

              return (
                <button
                  key={stat.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setFilter(stat.filter);
                    setPage(1);
                  }}
                  className={`cursor-pointer rounded-lg border bg-[var(--ct-surface)] p-4 text-left transition-colors md:p-5 ${
                    active
                      ? "border-[var(--ct-primary)] ring-1 ring-[var(--ct-primary)]"
                      : "border-[var(--ct-border)] hover:border-[var(--ct-muted)]"
                  }`}
                >

                  <div className="flex items-center justify-between">

                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-md ${stat.bg} ${stat.color}`}
                    >
                      <Icon
                        size={19}
                        strokeWidth={1.8}
                      />
                    </div>

                    {active && (
                      <span className="h-2 w-2 rounded-full bg-[var(--ct-primary)]" />
                    )}
                  </div>

                  <p className="ct-muted mt-4 text-xs font-medium sm:text-sm">
                    {stat.label}
                  </p>

                  <h2 className="mt-1 text-2xl font-semibold tracking-tight tabular-nums md:text-3xl">
                    {stat.value.toLocaleString()}
                  </h2>
                </button>
              );
            })}
          </section>
        )}

        {/* ========================================
            SEARCH AND FILTERS
        ======================================== */}

        <section className={`${cardClass} p-4 md:p-5`}>

          <div className="mb-4 flex items-center justify-between gap-3">

            <div className="flex items-center gap-2">

              <SlidersHorizontal
                size={16}
                className="ct-muted"
              />

              <h2 className="text-sm font-semibold">
                Search and filters
              </h2>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="cursor-pointer text-xs font-medium text-[var(--ct-primary)] hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* SEARCH AND DROPDOWNS */}

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_160px_160px]">

            {/* SEARCH */}

            <div className="relative">

              <Search
                size={17}
                className="ct-muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
              />

              <input
                type="search"
                value={search}
                aria-label="Search campus issues"
                placeholder="Search issues, locations, students..."
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                className="w-full rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)] py-2.5 pl-10 pr-10 text-sm text-[var(--ct-text)] outline-none placeholder:text-[var(--ct-muted)] focus:border-[var(--ct-primary)] [&::-webkit-search-cancel-button]:hidden"
              />

              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  className="ct-muted absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer hover:!text-[var(--ct-text)]"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* PRIORITY FILTER */}

            <div className="relative">

              <select
                aria-label="Filter by priority"
                value={priority}
                onChange={(event) => {
                  setPriority(
                    event.target.value as PriorityFilter
                  );

                  setPage(1);
                }}
                className={selectClass}
              >
                <option value="ALL">
                  All priorities
                </option>

                <option value="HIGH">
                  High priority
                </option>

                <option value="MEDIUM">
                  Medium priority
                </option>

                <option value="LOW">
                  Low priority
                </option>
              </select>

              <ChevronDown
                size={15}
                className="ct-muted pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
              />
            </div>

            {/* SORTING */}

            <div className="relative">

              <select
                aria-label="Sort issues"
                value={sort}
                onChange={(event) => {
                  setSort(
                    event.target.value as SortOption
                  );

                  setPage(1);
                }}
                className={selectClass}
              >
                <option value="newest">
                  Newest first
                </option>

                <option value="oldest">
                  Oldest first
                </option>

                <option value="priority">
                  Highest priority
                </option>
              </select>

              <ChevronDown
                size={15}
                className="ct-muted pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
              />
            </div>
          </div>

          {/* STATUS FILTERS */}

          <div className="mt-4 flex flex-wrap items-center gap-2">

            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={filter === item.value}
                onClick={() => {
                  setFilter(item.value);
                  setPage(1);
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                  filter === item.value
                    ? "border-[var(--ct-border)] bg-[var(--ct-active)] text-[var(--ct-text)]"
                    : "border-transparent text-[var(--ct-muted)] hover:bg-[var(--ct-surface-hover)]"
                }`}
              >
                {item.label}

                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] tabular-nums ${
                    filter === item.value
                      ? "bg-[var(--ct-surface)]"
                      : "bg-[var(--ct-active)]"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* ========================================
            ISSUE MANAGEMENT TABLE
        ======================================== */}

        <section className={`${cardClass} overflow-hidden`}>

          {/* TABLE HEADER */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ct-border)] p-5">

            <div>
              <h2 className="text-sm font-semibold">
                Issue management
              </h2>

              <p className="ct-muted mt-1 text-xs">
                {loading
                  ? "Loading campus issues..."
                  : error
                  ? "Unable to load issues"
                  : `${filtered.length} issue${
                      filtered.length !== 1
                        ? "s"
                        : ""
                    } found`}
              </p>
            </div>

            <div className="ct-muted flex items-center gap-2 text-xs">

              <ClipboardList size={15} />

              Campus records
            </div>
          </div>

          {/* LOADING STATE */}

          {loading ? (
            <div className="p-12">
              <Loader />
            </div>
          ) : error ? (

            /* ERROR STATE */

            <div className="flex min-h-[300px] flex-col items-center justify-center p-8 text-center">

              <AlertCircle
                size={30}
                className="mb-4 text-red-500"
              />

              <h3 className="text-sm font-semibold">
                Unable to load issues
              </h3>

              <p className="ct-muted mt-2 text-xs">
                {error}
              </p>

              <button
                type="button"
                onClick={() => void refetch()}
                className={`${buttonClass} mt-5`}
              >
                <RefreshCw size={14} />

                Try again
              </button>
            </div>
          ) : filtered.length === 0 ? (

            /* EMPTY STATE */

            <div className="flex min-h-[320px] flex-col items-center justify-center p-8 text-center">

              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-lg border border-[var(--ct-border)] bg-[var(--ct-active)]">

                <ClipboardList
                  size={28}
                  strokeWidth={1.5}
                  className="ct-muted"
                />
              </div>

              <h3 className="text-sm font-semibold">
                No issues found
              </h3>

              <p className="ct-muted mt-2 max-w-xs text-xs leading-6">
                {hasActiveFilters
                  ? "No issues match your current search or filters."
                  : "Reported campus issues will appear here."}
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className={`${buttonClass} mt-5`}
                >
                  Clear all filters
                </button>
              )}
            </div>
          ) : (

            /* ========================================
               TABLE CONTENT
            ======================================== */

            <>
              <div className="overflow-x-auto">

                <table className="w-full min-w-[1100px] text-left text-sm">

                  <thead className="border-b border-[var(--ct-border)] bg-[var(--ct-background)]">

                    <tr>
                      {[
                        "Issue",
                        "Image",
                        "Status",
                        "Priority",
                        "Location",
                        "Raised by",
                        "Assigned to",
                        "Date",
                        "Actions",
                      ].map((heading) => (
                        <th
                          key={heading}
                          scope="col"
                          className="ct-muted whitespace-nowrap px-4 py-3.5 text-xs font-medium"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[var(--ct-border)]">

                    {paginatedIssues.map((issue) => (
                      <tr
                        key={issue.id}
                        className="transition-colors hover:bg-[var(--ct-surface-hover)]"
                      >

                        {/* ISSUE TITLE */}

                        <td className="px-4 py-4">

                          <div className="max-w-[210px]">

                            <button
                              type="button"
                              onClick={() =>
                                setViewingIssue(issue)
                              }
                              title={issue.title}
                              className="block max-w-full cursor-pointer truncate text-left text-sm font-medium hover:text-[var(--ct-primary)]"
                            >
                              {issue.title}
                            </button>

                            {issue.category && (
                              <p className="ct-muted mt-1 truncate text-[11px] capitalize">
                                {issue.category
                                  .replace(/_/g, " ")
                                  .toLowerCase()}
                              </p>
                            )}
                          </div>
                        </td>

                        {/* ISSUE IMAGE */}

                        <td className="px-4 py-4">

                          {issue.imageUrl ? (
                            <button
                              type="button"
                              onClick={() =>
                                setImageModalUrl(
                                  issue.imageUrl!
                                )
                              }
                              title="View issue image"
                              aria-label={`View image for ${issue.title}`}
                              className="group relative h-11 w-11 cursor-pointer overflow-hidden rounded-md border border-[var(--ct-border)]"
                            >
                              <img
                                src={issue.imageUrl}
                                alt={issue.title}
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />

                              <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">

                                <Eye
                                  size={15}
                                  className="text-white"
                                />
                              </div>
                            </button>
                          ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)]">

                              <ImageIcon
                                size={17}
                                className="ct-muted"
                              />
                            </div>
                          )}
                        </td>

                        {/* STATUS */}

                        <td className="px-4 py-4">
                          <IssueStatusIndicator
                            status={issue.status}
                          />
                        </td>

                        {/* PRIORITY */}

                        <td className="px-4 py-4">
                          <IssuePriorityIndicator
                            priority={issue.priority}
                          />
                        </td>

                        {/* LOCATION */}

                        <td className="px-4 py-4">

                          <div className="ct-muted flex items-start gap-1.5 text-xs leading-5">

                            <MapPin
                              size={13}
                              className="mt-0.5 shrink-0"
                            />

                            <span className="max-w-[130px]">
                              {getLocation(issue)}
                            </span>
                          </div>
                        </td>

                        {/* RAISED BY */}

                        <td className="px-4 py-4">

                          <div className="flex items-center gap-2">

                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--ct-active)] text-[10px] font-semibold">

                              {issue.raisedBy?.name
                                ?.charAt(0)
                                .toUpperCase() || "?"}
                            </div>

                            <span className="max-w-[120px] truncate text-xs">

                              {issue.raisedBy?.name ||
                                "Unknown"}
                            </span>
                          </div>
                        </td>

                        {/* ASSIGNED STAFF */}

                        <td className="px-4 py-4">

                          {issue.assignment?.staff ? (
                            <div className="flex items-center gap-2">

                              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--ct-active)]">

                                <UserRound
                                  size={13}
                                  className="ct-muted"
                                />
                              </div>

                              <span className="max-w-[120px] truncate text-xs">

                                {issue.assignment.staff.name}
                              </span>
                            </div>
                          ) : (
                            <span className="ct-muted inline-flex items-center gap-1.5 whitespace-nowrap text-xs">

                              <span className="h-1.5 w-1.5 rounded-full bg-zinc-500" />

                              Unassigned
                            </span>
                          )}
                        </td>

                        {/* CREATED DATE */}

                        <td className="ct-muted whitespace-nowrap px-4 py-4 text-xs">

                          {formatDate(issue.createdAt)}
                        </td>

                        {/* ACTIONS */}

                        <td className="px-4 py-4">

                          <div className="flex items-center gap-2">

                            <button
                              type="button"
                              title="View issue details"
                              aria-label={`View ${issue.title}`}
                              onClick={() =>
                                setViewingIssue(issue)
                              }
                              className={`${buttonClass} !px-2.5`}
                            >
                              <Eye size={15} />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setAssigningIssue(issue)
                              }
                              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-[var(--ct-text)] px-3 py-2 text-xs font-medium text-[var(--ct-background)] transition-opacity hover:opacity-80"
                            >
                              <UserPlus size={13} />

                              {issue.assignment
                                ? "Reassign"
                                : "Assign"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ========================================
                  PAGINATION FOOTER
              ======================================== */}

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--ct-border)] px-5 py-4">

                <p className="ct-muted text-xs">

                  Showing{" "}

                  <span className="font-medium text-[var(--ct-text)]">
                    {startIndex + 1}–{endIndex}
                  </span>

                  {" "}of{" "}

                  <span className="font-medium text-[var(--ct-text)]">
                    {filtered.length}
                  </span>

                  {" "}issues
                </p>

                <div className="flex items-center gap-2">

                  <button
                    type="button"
                    aria-label="Previous page"
                    disabled={currentPage <= 1}
                    onClick={() =>
                      setPage(currentPage - 1)
                    }
                    className={`${buttonClass} !px-2`}
                  >
                    <ChevronLeft size={16} />
                  </button>

                  <span className="ct-muted px-2 text-xs tabular-nums">

                    Page{" "}

                    <span className="font-medium text-[var(--ct-text)]">
                      {currentPage}
                    </span>

                    {" "}of {totalPages}
                  </span>

                  <button
                    type="button"
                    aria-label="Next page"
                    disabled={
                      currentPage >= totalPages
                    }
                    onClick={() =>
                      setPage(currentPage + 1)
                    }
                    className={`${buttonClass} !px-2`}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* ========================================
          ISSUE DETAILS MODAL
      ======================================== */}

      {viewingIssue && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setViewingIssue(null)}
        >

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="issue-detail-title"
            onClick={(event) =>
              event.stopPropagation()
            }
            className={`${cardClass} max-h-[90vh] w-full max-w-2xl overflow-y-auto text-[var(--ct-text)]`}
          >

            {/* MODAL HEADER */}

            <div className="flex items-start justify-between gap-4 border-b border-[var(--ct-border)] p-5">

              <div>

                <p className="ct-muted mb-2 text-xs">
                  Issue details
                </p>

                <h2
                  id="issue-detail-title"
                  className="text-lg font-semibold tracking-tight"
                >
                  {viewingIssue.title}
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close issue details"
                onClick={() =>
                  setViewingIssue(null)
                }
                className={`${buttonClass} !p-2`}
              >
                <X size={18} />
              </button>
            </div>

            {/* MODAL BODY */}

            <div className="space-y-5 p-5">

              {/* STATUS AND PRIORITY */}

              <div className="flex flex-wrap items-center gap-3">

                <IssueStatusIndicator
                  status={viewingIssue.status}
                />

                <IssuePriorityIndicator
                  priority={viewingIssue.priority}
                />
              </div>

              {/* DESCRIPTION */}

              <div>

                <h3 className="mb-2 text-sm font-medium">
                  Description
                </h3>

                <p className="ct-muted whitespace-pre-wrap text-sm leading-7">

                  {viewingIssue.description ||
                    "No description provided."}
                </p>
              </div>

              {/* ATTACHED IMAGE */}

              {viewingIssue.imageUrl && (
                <div>

                  <h3 className="mb-3 text-sm font-medium">
                    Attached image
                  </h3>

                  <button
                    type="button"
                    onClick={() =>
                      setImageModalUrl(
                        viewingIssue.imageUrl!
                      )
                    }
                    className="block w-full cursor-zoom-in overflow-hidden rounded-lg border border-[var(--ct-border)] bg-[var(--ct-background)]"
                  >

                    <img
                      src={viewingIssue.imageUrl}
                      alt={viewingIssue.title}
                      className="max-h-[260px] w-full object-contain"
                    />
                  </button>
                </div>
              )}

              {/* ISSUE INFORMATION */}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                {[
                  {
                    label: "Category",
                    value:
                      viewingIssue.category
                        ?.replace(/_/g, " ")
                        .toLowerCase() ||
                      "Not specified",
                  },

                  {
                    label: "Location",
                    value: getLocation(viewingIssue),
                  },

                  {
                    label: "Raised by",
                    value:
                      viewingIssue.raisedBy?.name ||
                      "Unknown",
                  },

                  {
                    label: "Assigned to",
                    value:
                      viewingIssue.assignment?.staff
                        ?.name || "Unassigned",
                  },

                  {
                    label: "Reported on",
                    value: formatDate(
                      viewingIssue.createdAt
                    ),
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)] p-3"
                  >

                    <p className="ct-muted text-xs">
                      {item.label}
                    </p>

                    <p className="mt-2 text-sm font-medium capitalize">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* MODAL FOOTER */}

            <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--ct-border)] p-5">

              <button
                type="button"
                onClick={() =>
                  setViewingIssue(null)
                }
                className={buttonClass}
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => {
                  setAssigningIssue(viewingIssue);
                  setViewingIssue(null);
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[var(--ct-text)] px-4 py-2 text-xs font-medium text-[var(--ct-background)] hover:opacity-80"
              >
                <UserPlus size={15} />

                {viewingIssue.assignment
                  ? "Reassign staff"
                  : "Assign staff"}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ========================================
          EXISTING STAFF ASSIGNMENT MODAL
      ======================================== */}

      {assigningIssue && (
        <AssignStaffModal
          isOpen={!!assigningIssue}
          issueId={assigningIssue.id}
          onClose={() =>
            setAssigningIssue(null)
          }
          onAssigned={() => {
            void refetch();
            setAssigningIssue(null);
          }}
        />
      )}

      {/* ========================================
          IMAGE LIGHTBOX
      ======================================== */}

      {imageModalUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Issue image preview"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-5 backdrop-blur-sm"
          onClick={() => setImageModalUrl(null)}
        >

          <div
            className="relative w-full max-w-4xl"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="mb-3 flex items-center justify-between">

              <p className="text-sm font-medium text-white">
                Issue image
              </p>

              <button
                type="button"
                onClick={() =>
                  setImageModalUrl(null)
                }
                className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-white/20 bg-white/10 px-3 py-2 text-xs text-white transition-colors hover:bg-white/20"
              >
                <X size={15} />

                Close
              </button>
            </div>

            <img
              src={imageModalUrl}
              alt="Issue full view"
              className="max-h-[80vh] w-full rounded-lg bg-black object-contain"
            />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

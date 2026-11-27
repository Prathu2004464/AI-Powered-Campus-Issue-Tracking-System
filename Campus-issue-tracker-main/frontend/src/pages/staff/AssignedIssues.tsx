
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  ClipboardList,
  Clock3,
  Wrench,
  CheckCircle2,
  Search,
  RefreshCw,
  ArrowLeft,
  ArrowDownUp,
  ChevronDown,
  X,
  XCircle,
  Loader2,
  AlertTriangle,
  ListFilter,
  SearchX,
} from "lucide-react";

import { getAssignedIssues } from "../../api/issueApi";
import { useFetch } from "../../hooks/useFetch";

import DashboardLayout from "../../components/layout/DashboardLayout";
import AssignedIssueCard from "../../components/staff/AssignedIssueCard";

/* ========================================
   SHARED STYLES
======================================== */

const cardClass =
  "min-w-0 rounded-lg border border-[var(--ct-border)] bg-[var(--ct-surface)]";

const buttonClass =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-[var(--ct-border)] bg-[var(--ct-surface)] px-3 py-2.5 text-xs font-medium transition-colors hover:bg-[var(--ct-surface-hover)] disabled:cursor-not-allowed disabled:opacity-50";

/* ========================================
   TYPES
======================================== */

type StatusFilter =
  | "All"
  | "OPEN"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "REJECTED";

type SortOption =
  | "active"
  | "default"
  | "title-asc"
  | "title-desc";

/* ========================================
   STATUS CONFIGURATION
======================================== */

const STATUS_ORDER: Record<string, number> = {
  IN_PROGRESS: 0,
  OPEN: 1,
  RESOLVED: 2,
  REJECTED: 3,
};

const STATUS_LABELS: Record<StatusFilter, string> = {
  All: "All assignments",
  OPEN: "Pending issues",
  IN_PROGRESS: "Issues in progress",
  RESOLVED: "Resolved issues",
  REJECTED: "Rejected issues",
};

/* ========================================
   MAIN COMPONENT
======================================== */

export default function AssignedIssues() {

  const {
    data: issues,
    loading,
    error,
    refetch,
  } = useFetch(getAssignedIssues);

  const [search, setSearch] =
    useState("");

  const [status, setStatus] =
    useState<StatusFilter>("All");

  const [sortBy, setSortBy] =
    useState<SortOption>("active");

  /* ========================================
     ISSUE STATISTICS
  ======================================== */

  const total = issues?.length ?? 0;

  const open =
    issues?.filter(
      (issue) => issue.status === "OPEN"
    ).length ?? 0;

  const inProgress =
    issues?.filter(
      (issue) => issue.status === "IN_PROGRESS"
    ).length ?? 0;

  const resolved =
    issues?.filter(
      (issue) => issue.status === "RESOLVED"
    ).length ?? 0;

  const rejected =
    issues?.filter(
      (issue) => issue.status === "REJECTED"
    ).length ?? 0;

  /* ========================================
     STATISTIC CARDS
  ======================================== */

  const statistics = [
    {
      title: "Total assigned",
      value: total,
      icon: ClipboardList,
      color: "text-[var(--ct-muted)]",
      background: "bg-[var(--ct-active)]",
      filter: "All" as StatusFilter,
      description: "All your assignments",
    },

    {
      title: "Pending",
      value: open,
      icon: Clock3,
      color:
        "text-blue-600 dark:text-blue-400",
      background: "bg-blue-500/10",
      filter: "OPEN" as StatusFilter,
      description: "Awaiting action",
    },

    {
      title: "In progress",
      value: inProgress,
      icon: Wrench,
      color:
        "text-amber-600 dark:text-amber-400",
      background: "bg-amber-500/10",
      filter: "IN_PROGRESS" as StatusFilter,
      description: "Currently being handled",
    },

    {
      title: "Resolved",
      value: resolved,
      icon: CheckCircle2,
      color:
        "text-emerald-600 dark:text-emerald-400",
      background: "bg-emerald-500/10",
      filter: "RESOLVED" as StatusFilter,
      description: "Completed assignments",
    },
  ];

  /* ========================================
     FILTER TABS
  ======================================== */

  const filters = [
    {
      label: "All",
      value: "All" as StatusFilter,
      count: total,
      dot: "bg-zinc-500",
    },

    {
      label: "Pending",
      value: "OPEN" as StatusFilter,
      count: open,
      dot: "bg-blue-500",
    },

    {
      label: "In progress",
      value: "IN_PROGRESS" as StatusFilter,
      count: inProgress,
      dot: "bg-amber-500",
    },

    {
      label: "Resolved",
      value: "RESOLVED" as StatusFilter,
      count: resolved,
      dot: "bg-emerald-500",
    },

    {
      label: "Rejected",
      value: "REJECTED" as StatusFilter,
      count: rejected,
      dot: "bg-red-500",
    },
  ];

  /* ========================================
     FILTER AND SORT ISSUES
  ======================================== */

  const filteredIssues = useMemo(() => {

    if (!issues) return [];

    const query =
      search.trim().toLowerCase();

    const result = issues.filter((issue) => {

      const matchesSearch =
        !query ||
        issue.title
          .toLowerCase()
          .includes(query) ||
        (issue.description ?? "")
          .toLowerCase()
          .includes(query) ||
        (issue.category ?? "")
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        status === "All" ||
        issue.status === status;

      return (
        matchesSearch &&
        matchesStatus
      );

    });

    if (sortBy === "active") {

      result.sort(
        (a, b) =>
          (STATUS_ORDER[a.status] ?? 4) -
          (STATUS_ORDER[b.status] ?? 4)
      );

    }

    if (sortBy === "title-asc") {

      result.sort((a, b) =>
        a.title.localeCompare(b.title)
      );

    }

    if (sortBy === "title-desc") {

      result.sort((a, b) =>
        b.title.localeCompare(a.title)
      );

    }

    return result;

  }, [issues, search, status, sortBy]);

  /* ========================================
     RESET FILTERS
  ======================================== */

  const hasActiveFilters =
    search.trim() !== "" ||
    status !== "All" ||
    sortBy !== "active";

  const resetFilters = () => {

    setSearch("");
    setStatus("All");
    setSortBy("active");

  };

  /* ========================================
     PAGE INTERFACE
  ======================================== */

  return (
    <DashboardLayout>

      <div className="mx-auto max-w-7xl space-y-6 text-[var(--ct-text)]">

        {/* ========================================
            PAGE HEADER
        ======================================== */}

        <header>

          <Link
            to="/staff"
            className="mb-4 inline-flex items-center gap-2 text-xs font-medium text-[var(--ct-muted)] transition-colors hover:text-[var(--ct-text)]"
          >

            <ArrowLeft size={14} />

            Back to dashboard

          </Link>

          <div className="flex flex-wrap items-start justify-between gap-4">

            <div>

              <p className="mb-2 text-xs font-medium text-[var(--ct-muted)]">
                Staff Workspace / Assigned Issues
              </p>

              <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                Assigned issues
              </h1>

              <p className="mt-2 text-sm leading-6 text-[var(--ct-muted)]">
                Review, manage and resolve your
                assigned campus issues.
              </p>

            </div>

            <button
              type="button"
              onClick={() => void refetch()}
              disabled={loading}
              className={buttonClass}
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
            STATISTIC CARDS
        ======================================== */}

        <section className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">

          {statistics.map((stat) => {

            const Icon = stat.icon;

            const isSelected =
              status === stat.filter;

            return (
              <button
                key={stat.title}
                type="button"
                disabled={loading || !!error}
                aria-pressed={isSelected}
                onClick={() =>
                  setStatus(stat.filter)
                }
                className={`${cardClass} cursor-pointer p-4 text-left transition-colors disabled:cursor-default md:p-5 ${
                  isSelected
                    ? "!border-[var(--ct-muted)]"
                    : "hover:border-[var(--ct-muted)]"
                }`}
              >

                <div className="flex items-start justify-between gap-2">

                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-md ${stat.background} ${stat.color}`}
                  >

                    <Icon
                      size={20}
                      strokeWidth={1.8}
                    />

                  </div>

                  {isSelected && (

                    <span className="h-2 w-2 rounded-full bg-[var(--ct-text)]" />

                  )}

                </div>

                <p className="mt-4 text-xs font-medium text-[var(--ct-muted)] sm:text-sm">
                  {stat.title}
                </p>

                <h2 className="mt-1 text-2xl font-semibold tracking-tight tabular-nums md:text-3xl">

                  {loading || error
                    ? "—"
                    : stat.value}

                </h2>

                <p className="mt-2 hidden text-xs leading-5 text-[var(--ct-muted)] sm:block">

                  {stat.description}

                </p>

              </button>
            );

          })}

        </section>

        {/* ========================================
            FILTER WORKSPACE
        ======================================== */}

        <section className={`${cardClass} overflow-hidden`}>

          {/* STATUS TABS */}

          <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--ct-border)] p-3">

            {filters.map((filter) => {

              const isSelected =
                status === filter.value;

              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    setStatus(filter.value)
                  }
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                    isSelected
                      ? "border-[var(--ct-border)] bg-[var(--ct-active)] text-[var(--ct-text)]"
                      : "border-transparent text-[var(--ct-muted)] hover:bg-[var(--ct-surface-hover)] hover:text-[var(--ct-text)]"
                  }`}
                >

                  {filter.value !== "All" && (

                    <span
                      className={`h-1.5 w-1.5 rounded-full ${filter.dot}`}
                    />

                  )}

                  {filter.label}

                  <span className="text-[10px] tabular-nums text-[var(--ct-muted)]">

                    {loading || error
                      ? "—"
                      : filter.count}

                  </span>

                </button>
              );

            })}

          </div>

          {/* SEARCH AND SORT */}

          <div className="flex flex-col gap-3 p-4 md:flex-row md:items-center">

            {/* SEARCH FIELD */}

            <div className="relative min-w-0 flex-1">

              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ct-muted)]"
              />

              <input
                type="text"
                value={search}
                aria-label="Search assigned issues"
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search title, description or category..."
                className="w-full rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)] py-2.5 pl-10 pr-10 text-sm text-[var(--ct-text)] outline-none transition-colors placeholder:text-[var(--ct-muted)] focus:border-[var(--ct-muted)]"
              />

              {search && (

                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--ct-muted)] hover:text-[var(--ct-text)]"
                >

                  <X size={16} />

                </button>

              )}

            </div>

            {/* SORT DROPDOWN */}

            <div className="relative min-w-[180px]">

              <ArrowDownUp
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ct-muted)]"
              />

              <select
                value={sortBy}
                aria-label="Sort assigned issues"
                onChange={(event) =>
                  setSortBy(
                    event.target.value as SortOption
                  )
                }
                className="w-full cursor-pointer appearance-none rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)] py-2.5 pl-9 pr-9 text-xs font-medium text-[var(--ct-text)] outline-none focus:border-[var(--ct-muted)]"
              >

                <option value="active">
                  Active first
                </option>

                <option value="default">
                  Default order
                </option>

                <option value="title-asc">
                  Title: A to Z
                </option>

                <option value="title-desc">
                  Title: Z to A
                </option>

              </select>

              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ct-muted)]"
              />

            </div>

            {/* RESET FILTERS */}

            {hasActiveFilters && (

              <button
                type="button"
                onClick={resetFilters}
                className={`${buttonClass} shrink-0`}
              >

                <X size={14} />

                Reset filters

              </button>

            )}

          </div>

        </section>

        {/* ========================================
            RESULTS HEADER
        ======================================== */}

        {!loading && !error && (

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div className="flex items-center gap-2">

              <ListFilter
                size={17}
                className="text-[var(--ct-muted)]"
              />

              <h2 className="text-sm font-semibold">

                {STATUS_LABELS[status]}

              </h2>

            </div>

            <span className="text-xs tabular-nums text-[var(--ct-muted)]">

              Showing {filteredIssues.length} of{" "}
              {total} issues

            </span>

          </div>

        )}

        {/* ========================================
            LOADING STATE
        ======================================== */}

        {loading && (

          <section className={`${cardClass} flex min-h-[300px] flex-col items-center justify-center gap-3 p-6`}>

            <Loader2
              size={28}
              className="animate-spin text-[var(--ct-muted)]"
            />

            <p className="text-sm font-medium">
              Loading assigned issues
            </p>

            <p className="text-xs text-[var(--ct-muted)]">
              Retrieving your current assignments...
            </p>

          </section>

        )}

        {/* ========================================
            ERROR STATE
        ======================================== */}

        {!loading && error && (

          <section className={`${cardClass} flex min-h-[280px] flex-col items-center justify-center gap-3 p-6 text-center`}>

            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-500/10 text-red-500">

              <AlertTriangle size={25} />

            </div>

            <h2 className="text-sm font-semibold">
              Unable to load assigned issues
            </h2>

            <p className="max-w-sm text-xs leading-6 text-[var(--ct-muted)]">

              {String(error)}

            </p>

            <button
              type="button"
              onClick={() => void refetch()}
              className={buttonClass}
            >

              <RefreshCw size={14} />

              Try again

            </button>

          </section>

        )}

        {/* ========================================
            ASSIGNED ISSUE RESULTS
        ======================================== */}

        {!loading && !error && (

          filteredIssues.length === 0 ? (

            /* ========================================
               EMPTY STATE
            ======================================== */

            <section className={`${cardClass} flex min-h-[320px] flex-col items-center justify-center p-8 text-center`}>

              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-lg border border-[var(--ct-border)] bg-[var(--ct-active)] text-[var(--ct-muted)]">

                {total === 0 ? (

                  <ClipboardList size={27} />

                ) : (

                  <SearchX size={27} />

                )}

              </div>

              <h2 className="text-base font-semibold">

                {total === 0
                  ? "No assigned issues"
                  : "No matching issues"}

              </h2>

              <p className="mt-2 max-w-sm text-xs leading-6 text-[var(--ct-muted)]">

                {total === 0
                  ? "Issues assigned to you by an administrator will appear here."
                  : "No assignments match your current search or status filters. Try changing your filters."}

              </p>

              {total > 0 && (

                <button
                  type="button"
                  onClick={resetFilters}
                  className={`${buttonClass} mt-5`}
                >

                  <XCircle size={15} />

                  Clear filters

                </button>

              )}

            </section>

          ) : (

            /* ========================================
               ISSUE CARD LIST
            ======================================== */

            <div className="space-y-4">

              {filteredIssues.map((issue) => (

                <AssignedIssueCard
                  key={issue.id}
                  issue={issue}
                  onUpdate={refetch}
                />

              ))}

            </div>

          )

        )}

        {/* ========================================
            WORKLOAD SUMMARY
        ======================================== */}

        {!loading && !error && total > 0 && (

          <section className={`${cardClass} flex flex-wrap items-center justify-between gap-4 p-4`}>

            <div className="flex items-center gap-3">

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--ct-active)] text-[var(--ct-muted)]">

                <ClipboardList size={18} />

              </div>

              <div>

                <h3 className="text-xs font-medium">
                  Active workload
                </h3>

                <p className="mt-1 text-xs text-[var(--ct-muted)]">

                  {open + inProgress} issues require
                  attention

                </p>

              </div>

            </div>

            <div className="flex flex-wrap items-center gap-4">

              <div className="flex items-center gap-1.5 text-xs">

                <span className="h-2 w-2 rounded-full bg-blue-500" />

                <span className="text-[var(--ct-muted)]">
                  Pending
                </span>

                <span className="font-medium tabular-nums">
                  {open}
                </span>

              </div>

              <div className="flex items-center gap-1.5 text-xs">

                <span className="h-2 w-2 rounded-full bg-amber-500" />

                <span className="text-[var(--ct-muted)]">
                  In progress
                </span>

                <span className="font-medium tabular-nums">
                  {inProgress}
                </span>

              </div>

              <div className="flex items-center gap-1.5 text-xs">

                <span className="h-2 w-2 rounded-full bg-emerald-500" />

                <span className="text-[var(--ct-muted)]">
                  Resolved
                </span>

                <span className="font-medium tabular-nums">
                  {resolved}
                </span>

              </div>

            </div>

          </section>

        )}

        {/* ========================================
            FOOTER
        ======================================== */}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ct-border)] py-4 text-xs text-[var(--ct-muted)]">

          <div className="flex items-center gap-2">

            <ClipboardList size={14} />

            CampusTrack Assigned Issues

          </div>

          <span>
            Campus Service Management System
          </span>

        </footer>

      </div>

    </DashboardLayout>
  );
}

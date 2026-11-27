
import { Link } from "react-router-dom";
import { useMemo, useState } from "react";

import {
  Plus,
  Search,
  ClipboardList,
  AlertCircle,
  Clock3,
  CheckCircle2,
  SlidersHorizontal,
  X,
  Inbox,
} from "lucide-react";

import { getMyIssues } from "../../api/issueApi";
import { useFetch } from "../../hooks/useFetch";

import DashboardLayout from "../../components/layout/DashboardLayout";
import IssueCard from "../../components/student/IssueCard";
import Loader from "../../components/common/Loader";

export default function MyIssues() {
  const { data: issues, loading, error } =
    useFetch(getMyIssues);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState("newest");

  const stats = [
    {
      label: "Total issues",
      value: issues?.length ?? 0,
      icon: ClipboardList,
      filter: "All",
      color: "var(--ct-muted)",
    },
    {
      label: "Open issues",
      value:
        issues?.filter((i) => i.status === "OPEN").length ?? 0,
      icon: AlertCircle,
      filter: "OPEN",
      color: "var(--ct-info)",
    },
    {
      label: "In progress",
      value:
        issues?.filter((i) => i.status === "IN_PROGRESS")
          .length ?? 0,
      icon: Clock3,
      filter: "IN_PROGRESS",
      color: "var(--ct-warning)",
    },
    {
      label: "Resolved",
      value:
        issues?.filter((i) => i.status === "RESOLVED")
          .length ?? 0,
      icon: CheckCircle2,
      filter: "RESOLVED",
      color: "var(--ct-success)",
    },
  ];

  const filters = [
    { label: "All issues", value: "All" },
    { label: "Open", value: "OPEN" },
    { label: "In progress", value: "IN_PROGRESS" },
    { label: "Resolved", value: "RESOLVED" },
  ];

  const filteredIssues = useMemo(() => {
    if (!issues) return [];

    const query = search.trim().toLowerCase();

    const priorityRank = {
      HIGH: 3,
      MEDIUM: 2,
      LOW: 1,
    };

    return issues
      .filter((issue) => {
        const matchesSearch =
          issue.title.toLowerCase().includes(query) ||
          (issue.description ?? "")
            .toLowerCase()
            .includes(query) ||
          (issue.category ?? "")
            .toLowerCase()
            .includes(query);

        const matchesStatus =
          status === "All" || issue.status === status;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (sort === "oldest") {
          return (
            new Date(a.createdAt).getTime() -
            new Date(b.createdAt).getTime()
          );
        }

        if (sort === "priority") {
          return (
            priorityRank[b.priority] -
            priorityRank[a.priority]
          );
        }

        return (
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
        );
      });
  }, [issues, search, status, sort]);

  const clearFilters = () => {
    setSearch("");
    setStatus("All");
    setSort("newest");
  };

  const hasFilters =
    search !== "" ||
    status !== "All" ||
    sort !== "newest";

  return (
    <DashboardLayout>
      <div
        className="space-y-6"
        style={{ color: "var(--ct-text)" }}
      >
        {/* ==============================
            PAGE HEADER
        ============================== */}

        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="ct-muted mb-2 flex items-center gap-2 text-xs">
              <span>Workspace</span>
              <span>/</span>
              <span style={{ color: "var(--ct-text)" }}>
                My issues
              </span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight">
              My issues
            </h1>

            <p className="ct-muted mt-1 text-sm">
              Manage, monitor and track your reported campus issues.
            </p>
          </div>

          <Link
            to="/raise-issue"
            className="ct-primary-button"
          >
            <Plus size={16} />
            New issue
          </Link>
        </header>

        {/* ==============================
            STATISTICS
        ============================== */}

        {!loading && !error && (
          <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              const active = status === stat.filter;

              return (
                <button
                  key={stat.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatus(stat.filter)}
                  className="ct-surface cursor-pointer p-4 text-left transition-colors md:p-5"
                  style={{
                    borderColor: active
                      ? "var(--ct-primary)"
                      : "var(--ct-border)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="ct-muted text-xs font-medium">
                      {stat.label}
                    </span>

                    <Icon
                      size={18}
                      strokeWidth={1.7}
                      style={{ color: stat.color }}
                    />
                  </div>

                  <div className="mt-3 flex items-end justify-between">
                    <span className="text-3xl font-semibold tracking-tight tabular-nums">
                      {stat.value}
                    </span>

                    {active && (
                      <span
                        className="mb-2 h-2 w-2 rounded-full"
                        style={{
                          background: "var(--ct-primary)",
                        }}
                      />
                    )}
                  </div>

                  <p className="ct-muted mt-2 text-xs">
                    {active ? "Selected filter" : "Click to filter"}
                  </p>
                </button>
              );
            })}
          </section>
        )}

        {/* ==============================
            SEARCH AND FILTERS
        ============================== */}

        <section className="ct-surface p-4">
          <div className="flex flex-wrap items-center gap-3">

            {/* Search */}

            <div className="relative min-w-0 flex-1 basis-64">
              <Search
                size={16}
                className="ct-muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
              />

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, description or category..."
                aria-label="Search your issues"
                className="ct-input w-full !pl-10"
              />
            </div>

            {/* Sorting */}

            <div className="relative">
              <SlidersHorizontal
                size={16}
                className="ct-muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
              />

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort issues"
                className="ct-input cursor-pointer !pl-10 !pr-8 dark:[color-scheme:dark]"
                style={{
                  backgroundColor: "var(--ct-surface)",
                  color: "var(--ct-text)",
                }}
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
            </div>
          </div>

          {/* Status filters */}

          <div
            className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4"
            style={{
              borderColor: "var(--ct-border)",
            }}
          >
            {filters.map((filter) => {
              const active = status === filter.value;

              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatus(filter.value)}
                  className="cursor-pointer rounded-md border px-3 py-2 text-xs font-medium transition-colors"
                  style={{
                    background: active
                      ? "var(--ct-active)"
                      : "transparent",
                    color: active
                      ? "var(--ct-text)"
                      : "var(--ct-muted)",
                    borderColor: active
                      ? "var(--ct-border)"
                      : "transparent",
                  }}
                >
                  {filter.label}
                </button>
              );
            })}

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-auto inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium hover:underline"
                style={{
                  color: "var(--ct-primary)",
                }}
              >
                <X size={14} />
                Clear filters
              </button>
            )}
          </div>
        </section>

        {/* ==============================
            LOADING STATE
        ============================== */}

        {loading && (
          <Loader text="Loading your issues..." />
        )}

        {/* ==============================
            ERROR STATE
        ============================== */}

        {error && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-600 dark:text-red-400"
          >
            <AlertCircle
              size={18}
              className="shrink-0"
            />

            {error}
          </div>
        )}

        {/* ==============================
            ISSUE RESULTS
        ============================== */}

        {!loading && !error && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">
                Reported issues
              </h2>

              <span className="ct-muted text-xs">
                Showing {filteredIssues.length} of{" "}
                {issues?.length ?? 0} issues
              </span>
            </div>

            {filteredIssues.length === 0 ? (

              /* Empty state */

              <section className="ct-surface flex flex-col items-center px-6 py-14 text-center">
                <div
                  className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg border"
                  style={{
                    background: "var(--ct-surface-hover)",
                    borderColor: "var(--ct-border)",
                    color: "var(--ct-muted)",
                  }}
                >
                  <Inbox
                    size={24}
                    strokeWidth={1.5}
                  />
                </div>

                <h3 className="text-sm font-semibold">
                  {issues?.length
                    ? "No matching issues"
                    : "No issues reported yet"}
                </h3>

                <p className="ct-muted mt-2 max-w-sm text-xs leading-relaxed">
                  {issues?.length
                    ? "Try adjusting your search or filters."
                    : "Your reported campus issues will appear here once you submit your first request."}
                </p>

                {issues?.length ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="ct-primary-button mt-5"
                  >
                    Clear filters
                  </button>
                ) : (
                  <Link
                    to="/raise-issue"
                    className="ct-primary-button mt-5"
                  >
                    <Plus size={16} />
                    Report your first issue
                  </Link>
                )}
              </section>
            ) : (

              /* Original two-column issue cards */

              <div className="grid gap-5 lg:grid-cols-2">
                {filteredIssues.map((issue) => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* ==============================
            FOOTER
        ============================== */}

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

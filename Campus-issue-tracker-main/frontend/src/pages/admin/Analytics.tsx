
import { getStats } from "../../api/issueApi";
import { useFetch } from "../../hooks/useFetch";

import DashboardLayout from "../../components/layout/DashboardLayout";
import AnalyticsCharts from "../../components/admin/AnalyticsCharts";
import Loader from "../../components/common/Loader";

import { Link } from "react-router-dom";

import {
  ClipboardList,
  CheckCircle2,
  Clock3,
  Building2,
  RefreshCw,
  ArrowLeft,
  Activity,
  AlertCircle,
  ChartNoAxesCombined,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";

/* ========================================
   SHARED STYLES
======================================== */

const cardClass =
  "rounded-lg border border-[var(--ct-border)] bg-[var(--ct-surface)]";

const buttonClass =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-[var(--ct-border)] bg-[var(--ct-surface)] px-3 py-2 text-xs font-medium transition-colors hover:bg-[var(--ct-surface-hover)] disabled:cursor-not-allowed disabled:opacity-50";

/* ========================================
   MAIN COMPONENT
======================================== */

export default function Analytics() {
  const {
    data: stats,
    loading,
    error,
    refetch,
  } = useFetch(getStats);

  /* ========================================
     STATISTICS
  ======================================== */

  const totalIssues =
    stats?.statusData.reduce(
      (sum, item) => sum + item.count,
      0
    ) ?? 0;

  const resolvedIssues =
    stats?.statusData.find(
      (item) => item.name === "RESOLVED"
    )?.count ?? 0;

  const openIssues =
    stats?.statusData.find(
      (item) => item.name === "OPEN"
    )?.count ?? 0;

  const progressIssues =
    stats?.statusData.find(
      (item) => item.name === "IN_PROGRESS"
    )?.count ?? 0;

  const pendingIssues =
    stats?.statusData
      .filter(
        (item) => item.name !== "RESOLVED"
      )
      .reduce(
        (sum, item) => sum + item.count,
        0
      ) ?? 0;

  const totalBuildings =
    stats?.buildingData.length ?? 0;

  const resolutionRate =
    totalIssues > 0
      ? (resolvedIssues / totalIssues) * 100
      : 0;

  const pendingRate =
    totalIssues > 0
      ? (pendingIssues / totalIssues) * 100
      : 0;

  /* ========================================
     STATISTIC CARDS
  ======================================== */

  const statistics = [
    {
      title: "Total issues",
      value: totalIssues,
      description: "All reported campus issues",
      icon: ClipboardList,
      color: "text-[var(--ct-muted)]",
      bg: "bg-[var(--ct-active)]",
    },

    {
      title: "Resolved",
      value: resolvedIssues,
      description: "Successfully completed",
      icon: CheckCircle2,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-500/10",
    },

    {
      title: "Pending",
      value: pendingIssues,
      description: "Awaiting resolution",
      icon: Clock3,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-500/10",
    },

    {
      title: "Reported buildings",
      value: totalBuildings,
      description: "Buildings in analytics records",
      icon: Building2,
      color: "text-[var(--ct-muted)]",
      bg: "bg-[var(--ct-active)]",
    },
  ];

  /* ========================================
     STATUS BREAKDOWN
  ======================================== */

  const statusOverview = [
    {
      title: "Open issues",
      value: openIssues,
      color: "bg-blue-500",
      textColor: "text-blue-600 dark:text-blue-400",
    },

    {
      title: "In progress",
      value: progressIssues,
      color: "bg-amber-500",
      textColor: "text-amber-600 dark:text-amber-400",
    },

    {
      title: "Resolved",
      value: resolvedIssues,
      color: "bg-emerald-500",
      textColor: "text-emerald-600 dark:text-emerald-400",
    },
  ];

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
            to="/admin"
            className="ct-muted mb-4 inline-flex items-center gap-2 text-xs font-medium transition-colors hover:!text-[var(--ct-text)]"
          >
            <ArrowLeft size={14} />

            Back to dashboard
          </Link>

          <div className="flex flex-wrap items-start justify-between gap-4">

            <div>

              <p className="mb-2 text-xs font-medium text-[var(--ct-primary)]">
                Admin Workspace / Analytics
              </p>

              <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                Analytics dashboard
              </h1>

              <p className="ct-muted mt-2 text-sm leading-6">
                Track issue distribution, resolution performance
                and maintenance insights across the campus.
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
            LOADING STATE
        ======================================== */}

        {loading && !stats && (
          <section className={`${cardClass} p-12`}>

            <div className="flex flex-col items-center justify-center gap-4">

              <Loader />

              <p className="ct-muted text-xs">
                Loading campus analytics...
              </p>

            </div>
          </section>
        )}

        {/* ========================================
            ERROR STATE
        ======================================== */}

        {error && (
          <section className={`${cardClass} p-10`}>

            <div className="flex flex-col items-center justify-center text-center">

              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-red-500/10 text-red-500">

                <AlertCircle size={24} />

              </div>

              <h2 className="text-sm font-semibold">
                Failed to load analytics
              </h2>

              <p className="ct-muted mt-2 max-w-md text-xs leading-6">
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
          </section>
        )}

        {/* ========================================
            ANALYTICS CONTENT
        ======================================== */}

        {stats && !error && (
          <>

            {/* ========================================
                STATISTICS OVERVIEW
            ======================================== */}

            <section>

              <div className="mb-4 flex items-center justify-between gap-3">

                <h2 className="text-sm font-semibold">
                  Performance overview
                </h2>

                <div className="ct-muted flex items-center gap-2 text-xs">

                  <Activity size={14} />

                  Campus statistics

                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">

                {statistics.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <article
                      key={stat.title}
                      className={`${cardClass} p-4 transition-colors hover:border-[var(--ct-muted)] md:p-5`}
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

                        <Activity
                          size={15}
                          strokeWidth={1.5}
                          className="ct-muted"
                        />

                      </div>

                      <p className="ct-muted mt-4 text-xs font-medium sm:text-sm">
                        {stat.title}
                      </p>

                      <h3 className="mt-1 text-2xl font-semibold tracking-tight tabular-nums md:text-3xl">
                        {stat.value.toLocaleString()}
                      </h3>

                      <p className="ct-muted mt-2 hidden text-xs leading-5 sm:block">
                        {stat.description}
                      </p>

                    </article>
                  );
                })}

              </div>
            </section>

            {/* ========================================
                RESOLUTION PERFORMANCE
            ======================================== */}

            <section className={`${cardClass} p-5 md:p-6`}>

              <div className="flex flex-wrap items-start justify-between gap-4">

                <div className="flex items-start gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">

                    <TrendingUp
                      size={20}
                      strokeWidth={1.8}
                    />

                  </div>

                  <div>

                    <h2 className="text-sm font-semibold">
                      Resolution performance
                    </h2>

                    <p className="ct-muted mt-1 text-xs leading-5">
                      Overall campus issue completion rate.
                    </p>

                  </div>
                </div>

                <div className="text-right">

                  <p className="text-3xl font-semibold tracking-tight tabular-nums">
                    {resolutionRate.toFixed(1)}%
                  </p>

                  <p className="ct-muted mt-1 text-xs">
                    Resolution rate
                  </p>

                </div>
              </div>

              {/* PROGRESS BAR */}

              <div
                className="mt-6 flex h-2.5 overflow-hidden rounded-full bg-[var(--ct-active)]"
                role="progressbar"
                aria-label="Issue resolution rate"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={resolutionRate}
              >

                <div
                  className="h-full bg-emerald-500 transition-all duration-500"
                  style={{
                    width: `${resolutionRate}%`,
                  }}
                />

                <div
                  className="h-full bg-amber-500 transition-all duration-500"
                  style={{
                    width: `${pendingRate}%`,
                  }}
                />

              </div>

              {/* PROGRESS LEGEND */}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">

                <div className="flex items-center gap-2">

                  <span className="h-2 w-2 rounded-full bg-emerald-500" />

                  <span className="ct-muted text-xs">
                    Resolved
                  </span>

                  <span className="text-xs font-medium tabular-nums">
                    {resolvedIssues}
                  </span>

                </div>

                <div className="flex items-center gap-2">

                  <span className="h-2 w-2 rounded-full bg-amber-500" />

                  <span className="ct-muted text-xs">
                    Pending
                  </span>

                  <span className="text-xs font-medium tabular-nums">
                    {pendingIssues}
                  </span>

                </div>

              </div>

              {/* STATUS BREAKDOWN */}

              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[var(--ct-border)] pt-5 sm:grid-cols-3">

                {statusOverview.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)] p-4"
                  >

                    <div className="flex items-center gap-2">

                      <span
                        className={`h-2 w-2 rounded-full ${item.color}`}
                      />

                      <p className="ct-muted text-xs">
                        {item.title}
                      </p>

                    </div>

                    <div className="mt-3 flex items-end justify-between gap-2">

                      <p className="text-xl font-semibold tabular-nums">
                        {item.value}
                      </p>

                      <p className={`text-xs font-medium tabular-nums ${item.textColor}`}>

                        {totalIssues > 0
                          ? (
                              (item.value / totalIssues) *
                              100
                            ).toFixed(1)
                          : "0.0"}

                        %

                      </p>

                    </div>

                  </div>
                ))}

              </div>
            </section>

            {/* ========================================
                CAMPUS ANALYTICS CHARTS
            ======================================== */}

            <section className={`${cardClass} overflow-hidden`}>

              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--ct-border)] p-5">

                <div className="flex items-start gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[var(--ct-active)] ct-muted">

                    <ChartNoAxesCombined
                      size={20}
                      strokeWidth={1.8}
                    />

                  </div>

                  <div>

                    <h2 className="text-sm font-semibold">
                      Campus analytics
                    </h2>

                    <p className="ct-muted mt-1 text-xs leading-5">
                      Visual overview of campus issue
                      distribution and trends.
                    </p>

                  </div>

                </div>

                <span className="ct-muted rounded-md border border-[var(--ct-border)] px-3 py-1.5 text-xs">
                  All time
                </span>

              </div>

              {/* CHART CONTENT */}

              <div className="min-w-0 p-4 md:p-6">

                {totalIssues === 0 ? (

                  <div className="flex min-h-[280px] flex-col items-center justify-center text-center">

                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-lg border border-[var(--ct-border)] bg-[var(--ct-active)]">

                      <ChartNoAxesCombined
                        size={28}
                        strokeWidth={1.5}
                        className="ct-muted"
                      />

                    </div>

                    <h3 className="text-sm font-semibold">
                      No analytics data yet
                    </h3>

                    <p className="ct-muted mt-2 max-w-xs text-xs leading-6">
                      Charts and performance insights will
                      appear once campus issues are reported.
                    </p>

                  </div>

                ) : (

                  <AnalyticsCharts stats={stats} />

                )}

              </div>
            </section>

            {/* ========================================
                ISSUE MANAGEMENT LINK
            ======================================== */}

            <section className={`${cardClass} flex flex-wrap items-center justify-between gap-4 p-5`}>

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[var(--ct-active)] ct-muted">

                  <ClipboardList
                    size={19}
                    strokeWidth={1.8}
                  />

                </div>

                <div>

                  <h2 className="text-sm font-medium">
                    Explore campus issues
                  </h2>

                  <p className="ct-muted mt-1 text-xs leading-5">
                    Review individual reports and manage
                    staff assignments.
                  </p>

                </div>

              </div>

              <Link
                to="/all-issues"
                className={buttonClass}
              >
                View all issues

                <ArrowUpRight size={15} />

              </Link>

            </section>

          </>
        )}

        {/* ========================================
            PAGE FOOTER
        ======================================== */}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ct-border)] py-4">

          <div className="ct-muted flex items-center gap-2 text-xs">

            <Activity size={14} />

            CampusTrack Analytics

          </div>

          <p className="ct-muted text-xs">
            Campus Service Management System
          </p>

        </footer>

      </div>
    </DashboardLayout>
  );
}

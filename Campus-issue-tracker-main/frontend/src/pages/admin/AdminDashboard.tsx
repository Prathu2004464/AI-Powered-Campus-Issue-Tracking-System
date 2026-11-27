
import {
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";

import { Link } from "react-router-dom";

import {
  ClipboardList,
  AlertCircle,
  Clock3,
  CheckCircle2,
  ArrowUpRight,
  ArrowRight,
  Activity,
  ChartNoAxesCombined,
  Radio,
  Wifi,
  WifiOff,
  RefreshCw,
  UserCheck,
  CirclePlus,
  Layers3,
  Trash2,
  MapPin,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { useFetch } from "../../hooks/useFetch";
import { getStats } from "../../api/issueApi";
import { useSocket } from "../../hooks/useSocket";
import { useSocketContext } from "../../context/SocketContext";

import DashboardLayout from "../../components/layout/DashboardLayout";
import Loader from "../../components/common/Loader";

/* ========================================
   TYPES
======================================== */

type EventType =
  | "issue:created"
  | "issue:status_changed"
  | "issue:assigned";

interface LiveEvent {
  id: string;
  event: EventType;
  issueId: string;
  title: string;
  status?: string;
  raisedBy?: string;
  assignedTo?: string;
  building?: string;
  priority?: string;
  timestamp: string;
}

type EventPayload = Omit<LiveEvent, "id" | "event">;

/* ========================================
   EVENT CONFIGURATION
======================================== */

const EVENT_META = {
  "issue:created": {
    icon: CirclePlus,
    label: "New issue",
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-500/10",
  },

  "issue:status_changed": {
    icon: RefreshCw,
    label: "Status changed",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500/10",
  },

  "issue:assigned": {
    icon: UserCheck,
    label: "Staff assigned",
    color: "text-violet-600 dark:text-violet-400",
    bg: "bg-violet-500/10",
  },
};

const PRIORITY_COLOR: Record<string, string> = {
  HIGH: "bg-red-500/10 text-red-600 dark:text-red-400",

  MEDIUM:
    "bg-amber-500/10 text-amber-600 dark:text-amber-400",

  LOW: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
};

/* ========================================
   SHARED STYLES
======================================== */

const cardClass =
  "rounded-lg border border-[var(--ct-border)] bg-[var(--ct-surface)]";

const iconClass =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-md";

/* ========================================
   HELPERS
======================================== */

function timeAgo(ts: string): string {
  const timestamp = new Date(ts).getTime();

  if (!Number.isFinite(timestamp)) {
    return "Unknown time";
  }

  const diff = Math.max(
    0,
    Math.floor((Date.now() - timestamp) / 1000)
  );

  if (diff < 5) return "Just now";

  if (diff < 60) return `${diff}s ago`;

  if (diff < 3600) {
    return `${Math.floor(diff / 60)}m ago`;
  }

  if (diff < 86400) {
    return `${Math.floor(diff / 3600)}h ago`;
  }

  return `${Math.floor(diff / 86400)}d ago`;
}

function percentage(value: number, total: number) {
  if (total <= 0) return 0;

  return Math.min(
    100,
    Math.max(0, (value / total) * 100)
  );
}

function formatLabel(value: string) {
  return value.replace(/_/g, " ").toLowerCase();
}

/* ========================================
   MAIN COMPONENT
======================================== */

export default function AdminDashboard() {
  const { user } = useAuth();

  const { isConnected } = useSocketContext();

  const {
    data: stats,
    loading,
    refetch,
  } = useFetch(getStats);

  const [events, setEvents] = useState<LiveEvent[]>([]);

  const [lastUpdated, setLastUpdated] =
    useState<string | null>(null);

  const [, setClock] = useState(0);

  const feedRef = useRef<HTMLDivElement>(null);

  const refreshTimer = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  const refetchRef = useRef(refetch);

  /* ========================================
     KEEP REFRESH CALLBACK CURRENT
  ======================================== */

  useEffect(() => {
    refetchRef.current = refetch;
  }, [refetch]);

  /* ========================================
     UPDATE RELATIVE TIMESTAMPS
  ======================================== */

  useEffect(() => {
    const timer = setInterval(() => {
      setClock((previous) => previous + 1);
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  /* ========================================
     LAST UPDATED TIMESTAMP
  ======================================== */

  useEffect(() => {
    if (stats) {
      setLastUpdated(new Date().toISOString());
    }
  }, [stats]);

  /* ========================================
     REFRESH STATISTICS ON CONNECTION
  ======================================== */

  useEffect(() => {
    if (isConnected) {
      void refetchRef.current();
    }
  }, [isConnected]);

  /* ========================================
     CLEANUP
  ======================================== */

  useEffect(() => {
    return () => {
      if (refreshTimer.current) {
        clearTimeout(refreshTimer.current);
      }
    };
  }, []);

  /* ========================================
     REAL-TIME EVENT HANDLER
  ======================================== */

  const handleIssueEvent = useCallback(
    (event: EventType, data: EventPayload) => {
      const newEvent: LiveEvent = {
        ...data,

        id: `${Date.now()}-${Math.random()}`,

        event,

        timestamp:
          data.timestamp || new Date().toISOString(),
      };

      // Keep the latest 50 activity events.

      setEvents((previous) =>
        [newEvent, ...previous].slice(0, 50)
      );

      // Refresh backend statistics after socket events.
      // This avoids duplicate or incorrect counters.

      if (refreshTimer.current) {
        clearTimeout(refreshTimer.current);
      }

      refreshTimer.current = setTimeout(() => {
        void refetchRef.current();

        refreshTimer.current = null;
      }, 500);

      // Scroll to the latest activity.

      if (feedRef.current) {
        feedRef.current.scrollTop = 0;
      }
    },
    []
  );

  /* ========================================
     SOCKET EVENT CALLBACKS
  ======================================== */

  const onIssueCreated = useCallback(
    (data: EventPayload) => {
      handleIssueEvent("issue:created", data);
    },
    [handleIssueEvent]
  );

  const onStatusChanged = useCallback(
    (data: EventPayload) => {
      handleIssueEvent("issue:status_changed", data);
    },
    [handleIssueEvent]
  );

  const onIssueAssigned = useCallback(
    (data: EventPayload) => {
      handleIssueEvent("issue:assigned", data);
    },
    [handleIssueEvent]
  );

  /* ========================================
     SOCKET SUBSCRIPTIONS
  ======================================== */

  useSocket<EventPayload>(
    "issue:created",
    onIssueCreated
  );

  useSocket<EventPayload>(
    "issue:status_changed",
    onStatusChanged
  );

  useSocket<EventPayload>(
    "issue:assigned",
    onIssueAssigned
  );

  /* ========================================
     DASHBOARD STATISTICS
  ======================================== */

  const statusData = stats?.statusData ?? [];

  const total = stats?.total ?? 0;

  const open =
    statusData.find((item) => item.name === "OPEN")
      ?.count ?? 0;

  const inProgress =
    statusData.find(
      (item) => item.name === "IN_PROGRESS"
    )?.count ?? 0;

  const resolved =
    statusData.find(
      (item) => item.name === "RESOLVED"
    )?.count ?? 0;

  const resolutionRate = Math.round(
    percentage(resolved, total)
  );

  const other = Math.max(
    0,
    total - open - inProgress - resolved
  );

  /* ========================================
     STATISTIC CARDS
  ======================================== */

  const statCards = [
    {
      label: "Total issues",
      value: total,
      description: "All reported campus issues",
      icon: ClipboardList,
      color: "text-[var(--ct-muted)]",
      bg: "bg-[var(--ct-active)]",
    },

    {
      label: "Open issues",
      value: open,
      description: "Awaiting action",
      icon: AlertCircle,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-500/10",
    },

    {
      label: "In progress",
      value: inProgress,
      description: "Currently being handled",
      icon: Clock3,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-500/10",
    },

    {
      label: "Resolved",
      value: resolved,
      description: "Successfully completed",
      icon: CheckCircle2,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-500/10",
    },
  ];

  /* ========================================
     QUICK ACTIONS
  ======================================== */

  const quickActions = [
    {
      title: "All issues",
      description: "View and manage campus issues",
      icon: ClipboardList,
      to: "/all-issues",
    },

    {
      title: "Analytics",
      description: "Explore reports and insights",
      icon: ChartNoAxesCombined,
      to: "/analytics",
    },
  ];

  /* ========================================
     CATEGORY BREAKDOWN
  ======================================== */

  const categories = [...(stats?.categoryData ?? [])]
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  /* ========================================
     RESOLUTION BREAKDOWN
  ======================================== */

  const resolutionSegments = [
    {
      label: "Open",
      count: open,
      color: "bg-blue-500",
    },

    {
      label: "In progress",
      count: inProgress,
      color: "bg-amber-500",
    },

    {
      label: "Resolved",
      count: resolved,
      color: "bg-emerald-500",
    },

    ...(other > 0
      ? [
          {
            label: "Other",
            count: other,
            color: "bg-zinc-500",
          },
        ]
      : []),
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

        <header className="flex flex-wrap items-start justify-between gap-4">

          <div>
            <p className="mb-2 text-xs font-medium text-[var(--ct-primary)]">
              Admin Workspace / Overview
            </p>

            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              Admin dashboard
            </h1>

            <p className="ct-muted mt-2 text-sm">
              Welcome back, {user?.name || "Administrator"}.
              Monitor and manage campus operations.
            </p>
          </div>

          {/* HEADER CONTROLS */}

          <div className="flex flex-wrap items-center gap-2">

            {/* CONNECTION STATUS */}

            <div
              className={`inline-flex items-center gap-2 rounded-md border border-[var(--ct-border)] bg-[var(--ct-surface)] px-3 py-2 text-xs font-medium ${
                isConnected
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "ct-muted"
              }`}
            >
              {isConnected ? (
                <>
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-50" />

                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>

                  <Wifi size={14} />

                  Live connected
                </>
              ) : (
                <>
                  <WifiOff size={14} />

                  Connecting...
                </>
              )}
            </div>

            {/* MANUAL REFRESH */}

            <button
              type="button"
              onClick={() => void refetch()}
              disabled={loading}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[var(--ct-border)] bg-[var(--ct-surface)] px-3 py-2 text-xs font-medium transition-colors hover:bg-[var(--ct-surface-hover)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={loading ? "animate-spin" : ""}
              />

              Refresh
            </button>
          </div>
        </header>

        {/* ========================================
            STATISTICS SECTION
        ======================================== */}

        <section>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">

            <h2 className="text-sm font-semibold">
              Issue overview
            </h2>

            {lastUpdated && (
              <span className="ct-muted text-xs">
                Updated {timeAgo(lastUpdated).toLowerCase()}
              </span>
            )}
          </div>

          {loading && !stats ? (
            <div className={`${cardClass} p-10`}>
              <Loader />
            </div>
          ) : !stats ? (
            <div className={`${cardClass} p-8 text-center`}>

              <AlertCircle
                size={25}
                className="ct-muted mx-auto mb-3"
              />

              <p className="text-sm font-medium">
                Statistics unavailable
              </p>

              <p className="ct-muted mt-2 text-xs">
                Unable to load dashboard statistics.
              </p>

              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 rounded-md border border-[var(--ct-border)] px-4 py-2 text-xs hover:bg-[var(--ct-surface-hover)]"
              >
                Try again
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">

              {statCards.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className={`${cardClass} p-4 transition-colors hover:border-[var(--ct-muted)] md:p-5`}
                  >
                    <div className="flex items-center justify-between">

                      <div
                        className={`${iconClass} ${stat.bg} ${stat.color}`}
                      >
                        <Icon
                          size={19}
                          strokeWidth={1.8}
                        />
                      </div>

                      <Activity
                        size={15}
                        className="ct-muted"
                        strokeWidth={1.5}
                      />
                    </div>

                    <p className="ct-muted mt-4 text-xs font-medium sm:text-sm">
                      {stat.label}
                    </p>

                    <h3 className="mt-1 text-2xl font-semibold tracking-tight tabular-nums md:text-3xl">
                      {stat.value.toLocaleString()}
                    </h3>

                    <p className="ct-muted mt-2 hidden text-xs leading-5 sm:block">
                      {stat.description}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ========================================
            RESOLUTION OVERVIEW
        ======================================== */}

        {stats && (
          <section className={`${cardClass} p-5`}>

            <div className="flex flex-wrap items-start justify-between gap-4">

              <div className="flex items-start gap-3">

                <div className={`${iconClass} bg-emerald-500/10 text-emerald-600 dark:text-emerald-400`}>
                  <CheckCircle2
                    size={20}
                    strokeWidth={1.8}
                  />
                </div>

                <div>
                  <h2 className="text-sm font-semibold">
                    Resolution overview
                  </h2>

                  <p className="ct-muted mt-1 text-xs leading-5">
                    Overall campus issue resolution performance.
                  </p>
                </div>
              </div>

              <div className="text-right">

                <p className="text-2xl font-semibold tracking-tight tabular-nums">
                  {resolutionRate}%
                </p>

                <p className="ct-muted mt-1 text-xs">
                  Resolution rate
                </p>
              </div>
            </div>

            {/* SEGMENTED PROGRESS BAR */}

            <div
              className="mt-6 flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--ct-active)]"
              aria-label={`Resolution rate ${resolutionRate}%`}
            >
              {resolutionSegments.map((segment) => (
                <div
                  key={segment.label}
                  className={`${segment.color} h-full transition-all duration-500`}
                  style={{
                    width: `${percentage(
                      segment.count,
                      total
                    )}%`,
                  }}
                  title={`${segment.label}: ${segment.count}`}
                />
              ))}
            </div>

            {/* STATUS LEGEND */}

            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">

              {resolutionSegments.map((segment) => (
                <div
                  key={segment.label}
                  className="flex items-center gap-2 text-xs"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${segment.color}`}
                  />

                  <span className="ct-muted">
                    {segment.label}
                  </span>

                  <span className="font-medium tabular-nums">
                    {segment.count}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ct-border)] pt-4">

              <p className="ct-muted text-xs">
                {resolved} of {total} reported issues resolved
              </p>

              <Link
                to="/analytics"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ct-primary)] hover:underline"
              >
                View analytics

                <ArrowRight size={13} />
              </Link>
            </div>
          </section>
        )}

        {/* ========================================
            MAIN CONTENT GRID
        ======================================== */}

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">

          {/* ========================================
              LEFT COLUMN
          ======================================== */}

          <div className="min-w-0 space-y-5">

            {/* QUICK ACTIONS */}

            <section className={cardClass}>

              <div className="border-b border-[var(--ct-border)] p-5">

                <h2 className="text-sm font-semibold">
                  Quick actions
                </h2>

                <p className="ct-muted mt-1 text-xs">
                  Access your administrative tools.
                </p>
              </div>

              <div className="divide-y divide-[var(--ct-border)]">

                {quickActions.map((action) => {
                  const Icon = action.icon;

                  return (
                    <Link
                      key={action.title}
                      to={action.to}
                      className="group flex items-center gap-3 p-4 transition-colors hover:bg-[var(--ct-surface-hover)]"
                    >
                      <div className={`${iconClass} bg-[var(--ct-active)] ct-muted`}>

                        <Icon
                          size={18}
                          strokeWidth={1.7}
                        />
                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="text-sm font-medium">
                          {action.title}
                        </p>

                        <p className="ct-muted mt-1 text-xs leading-5">
                          {action.description}
                        </p>
                      </div>

                      <ArrowUpRight
                        size={16}
                        className="ct-muted shrink-0 transition-colors group-hover:text-[var(--ct-primary)]"
                      />
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* ========================================
                CATEGORY BREAKDOWN
            ======================================== */}

            <section className={cardClass}>

              <div className="flex items-center justify-between gap-3 border-b border-[var(--ct-border)] p-5">

                <div>
                  <h2 className="text-sm font-semibold">
                    Issues by category
                  </h2>

                  <p className="ct-muted mt-1 text-xs">
                    Top five reported categories.
                  </p>
                </div>

                <Layers3
                  size={18}
                  strokeWidth={1.7}
                  className="ct-muted"
                />
              </div>

              <div className="space-y-5 p-5">

                {categories.length === 0 ? (
                  <div className="py-6 text-center">

                    <Layers3
                      size={25}
                      className="ct-muted mx-auto mb-3"
                      strokeWidth={1.5}
                    />

                    <p className="ct-muted text-xs">
                      No category data available.
                    </p>
                  </div>
                ) : (
                  categories.map((category) => {
                    const pct = percentage(
                      category.count,
                      total
                    );

                    return (
                      <div key={category.name}>

                        <div className="mb-2 flex items-center justify-between gap-3">

                          <p className="min-w-0 truncate text-xs font-medium capitalize">
                            {formatLabel(category.name)}
                          </p>

                          <div className="flex shrink-0 items-center gap-2">

                            <span className="text-xs font-medium tabular-nums">
                              {category.count}
                            </span>

                            <span className="ct-muted w-9 text-right text-[11px] tabular-nums">
                              {Math.round(pct)}%
                            </span>
                          </div>
                        </div>

                        <div className="h-1.5 overflow-hidden rounded-full bg-[var(--ct-active)]">

                          <div
                            className="h-full rounded-full bg-[var(--ct-primary)] transition-all duration-500"
                            style={{
                              width: `${pct}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="border-t border-[var(--ct-border)] px-5 py-4">

                <Link
                  to="/analytics"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ct-primary)] hover:underline"
                >
                  Explore all categories

                  <ArrowRight size={13} />
                </Link>
              </div>
            </section>
          </div>

          {/* ========================================
              RIGHT COLUMN — LIVE ACTIVITY
          ======================================== */}

          <section className={`${cardClass} min-w-0 overflow-hidden`}>

            {/* ACTIVITY HEADER */}

            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--ct-border)] p-5">

              <div className="flex items-start gap-3">

                <div className={`${iconClass} bg-[var(--ct-active)] ct-muted`}>

                  <Activity
                    size={20}
                    strokeWidth={1.7}
                  />
                </div>

                <div>
                  <h2 className="text-sm font-semibold">
                    Live activity feed
                  </h2>

                  <p className="ct-muted mt-1 text-xs leading-5">
                    Real-time updates across your campus.
                  </p>
                </div>
              </div>

              {events.length > 0 && (
                <button
                  type="button"
                  onClick={() => setEvents([])}
                  className="ct-muted inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[var(--ct-border)] px-3 py-2 text-xs transition-colors hover:bg-[var(--ct-surface-hover)] hover:!text-[var(--ct-text)]"
                >
                  <Trash2 size={13} />

                  Clear
                </button>
              )}
            </div>

            {/* ACTIVITY CONNECTION BAR */}

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ct-border)] bg-[var(--ct-background)] px-5 py-3">

              <div className="flex items-center gap-2">

                <span
                  className={`h-2 w-2 rounded-full ${
                    isConnected
                      ? "bg-emerald-500"
                      : "bg-zinc-500"
                  }`}
                />

                <span className="ct-muted text-xs">
                  {isConnected
                    ? "Listening for events"
                    : "Connection unavailable"}
                </span>
              </div>

              <span className="ct-muted text-xs tabular-nums">
                {events.length} events
              </span>
            </div>

            {/* ========================================
                ACTIVITY FEED CONTENT
            ======================================== */}

            <div
              ref={feedRef}
              className="min-h-[380px] max-h-[570px] overflow-y-auto"
            >
              {events.length === 0 ? (

                /* EMPTY STATE */

                <div className="flex min-h-[380px] flex-col items-center justify-center px-8 py-12 text-center">

                  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-lg border border-[var(--ct-border)] bg-[var(--ct-active)]">

                    <Radio
                      size={28}
                      strokeWidth={1.5}
                      className="ct-muted"
                    />
                  </div>

                  <h3 className="text-sm font-semibold">
                    {isConnected
                      ? "Waiting for activity"
                      : "Waiting for connection"}
                  </h3>

                  <p className="ct-muted mt-2 max-w-xs text-xs leading-6">
                    New issues, status changes and staff
                    assignments will appear here automatically.
                  </p>

                  <div className="mt-5 inline-flex items-center gap-2 rounded-md border border-[var(--ct-border)] px-3 py-2 text-xs ct-muted">

                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isConnected
                          ? "animate-pulse bg-emerald-500"
                          : "bg-zinc-500"
                      }`}
                    />

                    {isConnected
                      ? "Live monitoring active"
                      : "Reconnecting to server"}
                  </div>
                </div>
              ) : (

                /* LIVE EVENT LIST */

                <div className="divide-y divide-[var(--ct-border)]">

                  {events.map((event) => {
                    const meta = EVENT_META[event.event];

                    const Icon = meta.icon;

                    const priorityColor =
                      PRIORITY_COLOR[event.priority || ""] ||
                      "bg-[var(--ct-active)] text-[var(--ct-muted)]";

                    return (
                      <article
                        key={event.id}
                        className="flex items-start gap-3 px-5 py-4 transition-colors hover:bg-[var(--ct-surface-hover)]"
                      >

                        {/* EVENT ICON */}

                        <div className={`${iconClass} ${meta.bg} ${meta.color}`}>

                          <Icon
                            size={18}
                            strokeWidth={1.8}
                          />
                        </div>

                        {/* EVENT INFORMATION */}

                        <div className="min-w-0 flex-1">

                          <div className="flex flex-wrap items-center gap-2">

                            <span className={`text-xs font-medium ${meta.color}`}>
                              {meta.label}
                            </span>

                            {event.priority && (
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${priorityColor}`}
                              >
                                {event.priority}
                              </span>
                            )}
                          </div>

                          <p className="mt-1.5 break-words text-sm font-medium leading-5">
                            {event.title || event.issueId}
                          </p>

                          {/* EVENT DESCRIPTION */}

                          <div className="ct-muted mt-1.5 space-y-1 text-xs leading-5">

                            {event.event === "issue:created" &&
                              event.raisedBy && (
                                <p>
                                  Raised by {event.raisedBy}
                                </p>
                              )}

                            {event.event === "issue:status_changed" &&
                              event.status && (
                                <p className="flex flex-wrap items-center gap-1.5">

                                  Status updated to

                                  <span className="font-medium capitalize text-[var(--ct-text)]">
                                    {formatLabel(event.status)}
                                  </span>
                                </p>
                              )}

                            {event.event === "issue:assigned" && (
                              <p>
                                {event.assignedTo
                                  ? `Assigned to ${event.assignedTo}`
                                  : "Assigned to staff"}
                              </p>
                            )}

                            {event.building && (
                              <p className="flex items-center gap-1.5">

                                <MapPin size={12} />

                                {event.building}
                              </p>
                            )}
                          </div>

                          {/* MOBILE TIMESTAMP */}

                          <p className="ct-muted mt-2 text-[11px] sm:hidden">
                            {timeAgo(event.timestamp)}
                          </p>
                        </div>

                        {/* DESKTOP TIMESTAMP */}

                        <time
                          dateTime={event.timestamp}
                          className="ct-muted mt-1 hidden shrink-0 text-[11px] sm:block"
                        >
                          {timeAgo(event.timestamp)}
                        </time>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ACTIVITY FOOTER */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ct-border)] px-5 py-4">

              <span className="ct-muted text-xs">
                Showing up to 50 recent live events
              </span>

              <Link
                to="/all-issues"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ct-primary)] hover:underline"
              >
                View all issues

                <ArrowRight size={13} />
              </Link>
            </div>
          </section>
        </div>

        {/* ========================================
            DASHBOARD FOOTER
        ======================================== */}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ct-border)] py-4">

          <div className="ct-muted flex items-center gap-2 text-xs">

            <Activity size={14} />

            CampusTrack Administration
          </div>

          <p className="ct-muted text-xs">
            Campus Service Management System
          </p>
        </footer>
      </div>
    </DashboardLayout>
  );
}

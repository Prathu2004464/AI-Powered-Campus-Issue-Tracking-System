
import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import type { FormEvent } from "react";

import toast from "react-hot-toast";
import { Link } from "react-router-dom";

import DashboardLayout from "../../components/layout/DashboardLayout";

import { getStaffList } from "../../api/adminApi";

import {
  getInvites,
  createInvite,
  deleteInvite,
} from "../../api/inviteApi";

import type { InviteToken } from "../../api/inviteApi";
import type { User } from "../../types/user";

import {
  Users,
  UserPlus,
  UserRound,
  Mail,
  Clock3,
  CheckCircle2,
  Search,
  RefreshCw,
  ArrowLeft,
  Link2,
  Copy,
  Check,
  Trash2,
  Loader2,
  ShieldCheck,
  AlertTriangle,
  X,
} from "lucide-react";

/* ========================================
   SHARED STYLES
======================================== */

const cardClass =
  "min-w-0 rounded-lg border border-[var(--ct-border)] bg-[var(--ct-surface)]";

const inputClass =
  "w-full min-w-0 rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)] px-3 py-2.5 text-sm text-[var(--ct-text)] outline-none transition-colors placeholder:text-[var(--ct-muted)] focus:border-[var(--ct-muted)] disabled:opacity-50";

const buttonClass =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-[var(--ct-border)] bg-[var(--ct-surface)] px-3 py-2 text-xs font-medium transition-colors hover:bg-[var(--ct-surface-hover)] disabled:cursor-not-allowed disabled:opacity-50";

const primaryButtonClass =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md bg-[var(--ct-text)] px-4 py-2.5 text-xs font-medium text-[var(--ct-background)] transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50";

const tableHeaderClass =
  "whitespace-nowrap px-5 py-3 text-left text-xs font-medium text-[var(--ct-muted)]";

const tableCellClass =
  "px-5 py-4 text-sm";

/* ========================================
   TYPES
======================================== */

type InviteStatus =
  | "Pending"
  | "Used"
  | "Expired";

type InviteFilter =
  | "All"
  | InviteStatus;

/* ========================================
   HELPER FUNCTIONS
======================================== */

function formatDate(dateStr: string) {
  const date = new Date(dateStr);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function isExpired(dateStr: string) {
  return new Date(dateStr) < new Date();
}

function getInviteStatus(
  invite: InviteToken
): InviteStatus {

  if (invite.usedAt) {
    return "Used";
  }

  if (isExpired(invite.expiresAt)) {
    return "Expired";
  }

  return "Pending";
}

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "ST"
  );
}

function getErrorMessage(
  error: unknown,
  fallback: string
) {
  return (
    (
      error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      }
    )?.response?.data?.message || fallback
  );
}

/* ========================================
   STATUS BADGE
======================================== */

function InviteStatusBadge({
  status,
}: {
  status: InviteStatus;
}) {

  const styles = {
    Pending: {
      container:
        "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
      dot: "bg-amber-500",
    },

    Used: {
      container:
        "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      dot: "bg-emerald-500",
    },

    Expired: {
      container:
        "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400",
      dot: "bg-red-500",
    },
  };

  const style = styles[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-medium ${style.container}`}
    >

      <span
        className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
      />

      {status}

    </span>
  );
}

/* ========================================
   LOADING STATE
======================================== */

function LoadingState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="flex min-h-[180px] items-center justify-center gap-2 text-sm text-[var(--ct-muted)]">

      <Loader2
        size={18}
        className="animate-spin"
      />

      {message}

    </div>
  );
}

/* ========================================
   MAIN COMPONENT
======================================== */

export default function StaffManagement() {

  /* ========================================
     STAFF STATE
  ======================================== */

  const [search, setSearch] =
    useState("");

  const [staff, setStaff] =
    useState<User[]>([]);

  const [staffLoading, setStaffLoading] =
    useState(true);

  const [staffError, setStaffError] =
    useState(false);

  /* ========================================
     INVITATION STATE
  ======================================== */

  const [invites, setInvites] =
    useState<InviteToken[]>([]);

  const [invitesLoading, setInvitesLoading] =
    useState(true);

  const [invitesError, setInvitesError] =
    useState(false);

  const [inviteFilter, setInviteFilter] =
    useState<InviteFilter>("All");

  const [inviteSearch, setInviteSearch] =
    useState("");

  /* ========================================
     INVITATION FORM
  ======================================== */

  const [inviteName, setInviteName] =
    useState("");

  const [inviteEmail, setInviteEmail] =
    useState("");

  const [inviteLoading, setInviteLoading] =
    useState(false);

  const [generatedLink, setGeneratedLink] =
    useState<string | null>(null);

  const [copied, setCopied] =
    useState(false);

  /* ========================================
     DELETE STATE
  ======================================== */

  const [deleteTarget, setDeleteTarget] =
    useState<InviteToken | null>(null);

  const [deleting, setDeleting] =
    useState(false);

  /* ========================================
     REFERENCES
  ======================================== */

  const inviteSectionRef =
    useRef<HTMLElement>(null);

  const nameInputRef =
    useRef<HTMLInputElement>(null);

  const copyTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(
      null
    );

  /* ========================================
     FETCH STAFF
  ======================================== */

  const fetchStaff = useCallback(async () => {

    setStaffLoading(true);
    setStaffError(false);

    try {

      const data = await getStaffList();

      setStaff(data);

    } catch {

      setStaffError(true);

      toast.error(
        "Failed to load staff list"
      );

    } finally {

      setStaffLoading(false);

    }

  }, []);

  /* ========================================
     FETCH INVITATIONS
  ======================================== */

  const fetchInvites = useCallback(async () => {

    setInvitesLoading(true);
    setInvitesError(false);

    try {

      const data = await getInvites();

      setInvites(data);

    } catch {

      setInvitesError(true);

      toast.error(
        "Failed to load invites"
      );

    } finally {

      setInvitesLoading(false);

    }

  }, []);

  /* ========================================
     INITIAL LOAD
  ======================================== */

  useEffect(() => {

    void fetchStaff();
    void fetchInvites();

  }, [fetchStaff, fetchInvites]);

  /* ========================================
     CLEANUP
  ======================================== */

  useEffect(() => {

    return () => {

      if (copyTimerRef.current) {

        clearTimeout(copyTimerRef.current);

      }

    };

  }, []);

  /* ========================================
     MODAL KEYBOARD CONTROL
  ======================================== */

  useEffect(() => {

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {

      if (
        event.key === "Escape" &&
        !deleting
      ) {

        setDeleteTarget(null);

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

  }, [deleting]);

  /* ========================================
     REFRESH DATA
  ======================================== */

  const refreshData = () => {

    void fetchStaff();
    void fetchInvites();

  };

  const refreshing =
    staffLoading || invitesLoading;

  /* ========================================
     SCROLL TO INVITATION FORM
  ======================================== */

  const openInviteForm = () => {

    inviteSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    nameInputRef.current?.focus({
      preventScroll: true,
    });

  };

  /* ========================================
     GENERATE INVITATION
  ======================================== */

  const handleGenerateInvite = async (
    event: FormEvent<HTMLFormElement>
  ) => {

    event.preventDefault();

    if (inviteLoading || deleting) {
      return;
    }

    const name = inviteName.trim();

    const email = inviteEmail.trim();

    if (!name || !email) {

      toast.error(
        "Please fill in both name and email"
      );

      return;

    }

    if (copyTimerRef.current) {

      clearTimeout(copyTimerRef.current);

    }

    setInviteLoading(true);
    setGeneratedLink(null);
    setCopied(false);

    try {

      const { link } = await createInvite(
        email,
        name
      );

      setGeneratedLink(link);

      setInviteName("");
      setInviteEmail("");

      toast.success(
        "Invite link generated!"
      );

      await fetchInvites();

    } catch (error) {

      toast.error(
        getErrorMessage(
          error,
          "Failed to generate invite"
        )
      );

    } finally {

      setInviteLoading(false);

    }

  };

  /* ========================================
     COPY INVITATION LINK
  ======================================== */

  const handleCopy = async () => {

    if (!generatedLink) {
      return;
    }

    try {

      await navigator.clipboard.writeText(
        generatedLink
      );

      setCopied(true);

      toast.success(
        "Invitation link copied"
      );

      if (copyTimerRef.current) {

        clearTimeout(copyTimerRef.current);

      }

      copyTimerRef.current = setTimeout(
        () => setCopied(false),
        2000
      );

    } catch {

      toast.error(
        "Unable to copy. Select and copy the link manually."
      );

    }

  };

  /* ========================================
     DELETE INVITATION
  ======================================== */

  const handleDeleteInvite = async () => {

    if (!deleteTarget || deleting) {
      return;
    }

    setDeleting(true);

    try {

      await deleteInvite(deleteTarget.id);

      setInvites((previous) =>
        previous.filter(
          (invite) =>
            invite.id !== deleteTarget.id
        )
      );

      setGeneratedLink(null);
      setCopied(false);

      setDeleteTarget(null);

      toast.success(
        "Invite deleted"
      );

    } catch (error) {

      toast.error(
        getErrorMessage(
          error,
          "Failed to delete invite"
        )
      );

    } finally {

      setDeleting(false);

    }

  };

  /* ========================================
     FILTER STAFF
  ======================================== */

  const filteredStaff = staff.filter(
    (member) => {

      const query =
        search.trim().toLowerCase();

      return (
        member.name
          .toLowerCase()
          .includes(query) ||
        member.email
          .toLowerCase()
          .includes(query)
      );

    }
  );

  /* ========================================
     FILTER INVITATIONS
  ======================================== */

  const filteredInvites = invites.filter(
    (invite) => {

      const query =
        inviteSearch.trim().toLowerCase();

      const matchesSearch =
        invite.name
          .toLowerCase()
          .includes(query) ||
        invite.email
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        inviteFilter === "All" ||
        getInviteStatus(invite) ===
          inviteFilter;

      return (
        matchesSearch && matchesStatus
      );

    }
  );

  /* ========================================
     STATISTICS
  ======================================== */

  const pendingInvites = invites.filter(
    (invite) =>
      getInviteStatus(invite) === "Pending"
  ).length;

  const expiredInvites = invites.filter(
    (invite) =>
      getInviteStatus(invite) === "Expired"
  ).length;

  const usedInvites = invites.filter(
    (invite) =>
      getInviteStatus(invite) === "Used"
  ).length;

  const statistics = [
    {
      title: "Total staff",
      value: staff.length,
      description: "Registered staff members",
      icon: Users,
      color: "text-[var(--ct-muted)]",
      bg: "bg-[var(--ct-active)]",
      unavailable: staffError || staffLoading,
    },

    {
      title: "Pending invites",
      value: pendingInvites,
      description: "Awaiting registration",
      icon: Mail,
      color:
        "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-500/10",
      unavailable: invitesError || invitesLoading,
    },

    {
      title: "Expired invites",
      value: expiredInvites,
      description: "No longer valid",
      icon: Clock3,
      color:
        "text-red-600 dark:text-red-400",
      bg: "bg-red-500/10",
      unavailable: invitesError || invitesLoading,
    },

    {
      title: "Used invites",
      value: usedInvites,
      description: "Completed registrations",
      icon: CheckCircle2,
      color:
        "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-500/10",
      unavailable: invitesError || invitesLoading,
    },
  ];

  const filters: {
    label: string;
    value: InviteFilter;
    count: number;
  }[] = [
    {
      label: "All invitations",
      value: "All",
      count: invites.length,
    },

    {
      label: "Pending",
      value: "Pending",
      count: pendingInvites,
    },

    {
      label: "Used",
      value: "Used",
      count: usedInvites,
    },

    {
      label: "Expired",
      value: "Expired",
      count: expiredInvites,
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
            className="mb-4 inline-flex items-center gap-2 text-xs font-medium text-[var(--ct-muted)] transition-colors hover:text-[var(--ct-text)]"
          >

            <ArrowLeft size={14} />

            Back to dashboard

          </Link>

          <div className="flex flex-wrap items-start justify-between gap-4">

            <div>

              <p className="mb-2 text-xs font-medium text-[var(--ct-primary)]">
                Admin Workspace / Staff Management
              </p>

              <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                Staff management
              </h1>

              <p className="mt-2 text-sm leading-6 text-[var(--ct-muted)]">
                Manage campus staff members,
                registration invitations and team access.
              </p>

            </div>

            <div className="flex flex-wrap items-center gap-2">

              <button
                type="button"
                onClick={refreshData}
                disabled={
                  refreshing ||
                  inviteLoading ||
                  deleting
                }
                className={buttonClass}
              >

                <RefreshCw
                  size={15}
                  className={
                    refreshing
                      ? "animate-spin"
                      : ""
                  }
                />

                Refresh

              </button>

              <button
                type="button"
                onClick={openInviteForm}
                className={primaryButtonClass}
              >

                <UserPlus size={16} />

                Invite staff

              </button>

            </div>

          </div>

        </header>

        {/* ========================================
            STATISTIC CARDS
        ======================================== */}

        <section className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">

          {statistics.map((stat) => {

            const Icon = stat.icon;

            return (
              <article
                key={stat.title}
                className={`${cardClass} p-4 transition-colors hover:border-[var(--ct-muted)] md:p-5`}
              >

                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-md ${stat.bg} ${stat.color}`}
                >

                  <Icon
                    size={19}
                    strokeWidth={1.8}
                  />

                </div>

                <p className="mt-4 text-xs font-medium text-[var(--ct-muted)] sm:text-sm">
                  {stat.title}
                </p>

                <h2 className="mt-1 text-2xl font-semibold tracking-tight tabular-nums md:text-3xl">

                  {stat.unavailable
                    ? "—"
                    : stat.value}

                </h2>

                <p className="mt-2 hidden text-xs leading-5 text-[var(--ct-muted)] sm:block">
                  {stat.description}
                </p>

              </article>
            );

          })}

        </section>

        {/* ========================================
            CURRENT STAFF
        ======================================== */}

        <section className={`${cardClass} overflow-hidden`}>

          {/* STAFF HEADER */}

          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--ct-border)] p-5">

            <div className="flex items-start gap-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[var(--ct-active)] text-[var(--ct-muted)]">

                <Users
                  size={20}
                  strokeWidth={1.8}
                />

              </div>

              <div>

                <h2 className="text-sm font-semibold">
                  Current staff
                </h2>

                <p className="mt-1 text-xs leading-5 text-[var(--ct-muted)]">
                  Staff members registered in CampusTrack.
                </p>

              </div>

            </div>

            <span className="rounded-md border border-[var(--ct-border)] px-3 py-1.5 text-xs text-[var(--ct-muted)]">

              {staffError || staffLoading
                ? "—"
                : staff.length}{" "}

              members

            </span>

          </div>

          {/* STAFF SEARCH */}

          <div className="border-b border-[var(--ct-border)] p-4">

            <div className="relative max-w-md">

              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ct-muted)]"
              />

              <input
                type="text"
                value={search}
                aria-label="Search staff"
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search staff by name or email..."
                className={`${inputClass} !pl-9 !pr-9`}
              />

              {search && (

                <button
                  type="button"
                  aria-label="Clear staff search"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--ct-muted)] hover:text-[var(--ct-text)]"
                >

                  <X size={15} />

                </button>

              )}

            </div>

          </div>

          {/* STAFF TABLE */}

          {staffLoading ? (

            <LoadingState message="Loading staff members..." />

          ) : staffError ? (

            <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 p-6 text-center">

              <AlertTriangle
                size={25}
                className="text-red-500"
              />

              <p className="text-sm font-medium">
                Failed to load staff members
              </p>

              <button
                type="button"
                onClick={() => void fetchStaff()}
                className={buttonClass}
              >

                <RefreshCw size={14} />

                Try again

              </button>

            </div>

          ) : filteredStaff.length === 0 ? (

            <div className="flex min-h-[220px] flex-col items-center justify-center p-6 text-center">

              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--ct-border)] bg-[var(--ct-active)] text-[var(--ct-muted)]">

                <Users size={24} />

              </div>

              <h3 className="text-sm font-semibold">

                {search
                  ? "No matching staff members"
                  : "No staff members yet"}

              </h3>

              <p className="mt-2 max-w-xs text-xs leading-6 text-[var(--ct-muted)]">

                {search
                  ? "Try searching with a different name or email."
                  : "Invite your first staff member to get started."}

              </p>

              {!search && (

                <button
                  type="button"
                  onClick={openInviteForm}
                  className={`${buttonClass} mt-4`}
                >

                  <UserPlus size={15} />

                  Invite staff

                </button>

              )}

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[600px] text-sm">

                <thead className="border-b border-[var(--ct-border)] bg-[var(--ct-background)]">

                  <tr>

                    <th
                      scope="col"
                      className={tableHeaderClass}
                    >
                      Staff member
                    </th>

                    <th
                      scope="col"
                      className={tableHeaderClass}
                    >
                      Joined date
                    </th>

                    <th
                      scope="col"
                      className={tableHeaderClass}
                    >
                      Role
                    </th>

                  </tr>

                </thead>

                <tbody className="divide-y divide-[var(--ct-border)]">

                  {filteredStaff.map((member) => {

                    const createdAt = (
                      member as User & {
                        createdAt?: string;
                      }
                    ).createdAt;

                    return (
                      <tr
                        key={member.id}
                        className="transition-colors hover:bg-[var(--ct-surface-hover)]"
                      >

                        <td className={tableCellClass}>

                          <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[var(--ct-border)] bg-[var(--ct-active)] text-xs font-semibold">

                              {getInitials(member.name)}

                            </div>

                            <div className="min-w-0">

                              <p className="font-medium">
                                {member.name}
                              </p>

                              <p className="mt-1 text-xs text-[var(--ct-muted)]">
                                {member.email}
                              </p>

                            </div>

                          </div>

                        </td>

                        <td className={`${tableCellClass} whitespace-nowrap text-xs text-[var(--ct-muted)]`}>

                          {createdAt
                            ? formatDate(createdAt)
                            : "—"}

                        </td>

                        <td className={tableCellClass}>

                          <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--ct-border)] bg-[var(--ct-active)] px-2.5 py-1 text-xs font-medium">

                            <UserRound size={12} />

                            Staff

                          </span>

                        </td>

                      </tr>
                    );

                  })}

                </tbody>

              </table>

            </div>

          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ct-border)] px-5 py-3 text-xs text-[var(--ct-muted)]">

            <span>

              {staffError || staffLoading
                ? "Staff records unavailable"
                : `${filteredStaff.length} of ${staff.length} staff members`}

            </span>

            <span>
              Campus staff directory
            </span>

          </div>

        </section>

        {/* ========================================
            STAFF INVITATIONS
        ======================================== */}

        <section className={`${cardClass} overflow-hidden`}>

          {/* INVITATION HEADER */}

          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--ct-border)] p-5">

            <div className="flex items-start gap-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[var(--ct-active)] text-[var(--ct-muted)]">

                <Mail
                  size={20}
                  strokeWidth={1.8}
                />

              </div>

              <div>

                <h2 className="text-sm font-semibold">
                  Staff invitations
                </h2>

                <p className="mt-1 text-xs leading-5 text-[var(--ct-muted)]">
                  Track pending, used and expired
                  registration invitations.
                </p>

              </div>

            </div>

            <span className="rounded-md border border-[var(--ct-border)] px-3 py-1.5 text-xs text-[var(--ct-muted)]">

              {invitesError || invitesLoading
                ? "—"
                : invites.length}{" "}

              invitations

            </span>

          </div>

          {/* INVITATION FILTERS */}

          <div className="space-y-4 border-b border-[var(--ct-border)] p-4">

            <div className="flex flex-wrap items-center gap-1.5">

              {filters.map((filter) => (

                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={
                    inviteFilter === filter.value
                  }
                  onClick={() =>
                    setInviteFilter(filter.value)
                  }
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                    inviteFilter === filter.value
                      ? "border-[var(--ct-border)] bg-[var(--ct-active)] text-[var(--ct-text)]"
                      : "border-transparent text-[var(--ct-muted)] hover:bg-[var(--ct-surface-hover)] hover:text-[var(--ct-text)]"
                  }`}
                >

                  {filter.label}

                  <span className="text-[10px] tabular-nums text-[var(--ct-muted)]">

                    {invitesError || invitesLoading
                      ? "—"
                      : filter.count}

                  </span>

                </button>

              ))}

            </div>

            <div className="relative max-w-md">

              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ct-muted)]"
              />

              <input
                type="text"
                value={inviteSearch}
                aria-label="Search invitations"
                onChange={(event) =>
                  setInviteSearch(
                    event.target.value
                  )
                }
                placeholder="Search invitations..."
                className={`${inputClass} !pl-9 !pr-9`}
              />

              {inviteSearch && (

                <button
                  type="button"
                  aria-label="Clear invitation search"
                  onClick={() =>
                    setInviteSearch("")
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--ct-muted)] hover:text-[var(--ct-text)]"
                >

                  <X size={15} />

                </button>

              )}

            </div>

          </div>

          {/* INVITATION TABLE */}

          {invitesLoading ? (

            <LoadingState message="Loading invitations..." />

          ) : invitesError ? (

            <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 p-6 text-center">

              <AlertTriangle
                size={25}
                className="text-red-500"
              />

              <p className="text-sm font-medium">
                Failed to load invitations
              </p>

              <button
                type="button"
                onClick={() => void fetchInvites()}
                className={buttonClass}
              >

                <RefreshCw size={14} />

                Try again

              </button>

            </div>

          ) : filteredInvites.length === 0 ? (

            <div className="flex min-h-[220px] flex-col items-center justify-center p-6 text-center">

              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--ct-border)] bg-[var(--ct-active)] text-[var(--ct-muted)]">

                <Mail size={24} />

              </div>

              <h3 className="text-sm font-semibold">

                {invites.length === 0
                  ? "No invitations yet"
                  : "No matching invitations"}

              </h3>

              <p className="mt-2 max-w-xs text-xs leading-6 text-[var(--ct-muted)]">

                {invites.length === 0
                  ? "Generate an invitation link to register a new staff member."
                  : "Try changing your search or invitation status filter."}

              </p>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[760px] text-sm">

                <thead className="border-b border-[var(--ct-border)] bg-[var(--ct-background)]">

                  <tr>

                    <th
                      scope="col"
                      className={tableHeaderClass}
                    >
                      Staff details
                    </th>

                    <th
                      scope="col"
                      className={tableHeaderClass}
                    >
                      Created
                    </th>

                    <th
                      scope="col"
                      className={tableHeaderClass}
                    >
                      Expires
                    </th>

                    <th
                      scope="col"
                      className={tableHeaderClass}
                    >
                      Status
                    </th>

                    <th
                      scope="col"
                      className={`${tableHeaderClass} !text-right`}
                    >
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody className="divide-y divide-[var(--ct-border)]">

                  {filteredInvites.map((invite) => {

                    const status =
                      getInviteStatus(invite);

                    return (
                      <tr
                        key={invite.id}
                        className="transition-colors hover:bg-[var(--ct-surface-hover)]"
                      >

                        <td className={tableCellClass}>

                          <div className="flex items-center gap-3">

                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--ct-border)] bg-[var(--ct-active)] text-[var(--ct-muted)]">

                              <Mail size={16} />

                            </div>

                            <div>

                              <p className="text-sm font-medium">
                                {invite.name}
                              </p>

                              <p className="mt-1 text-xs text-[var(--ct-muted)]">
                                {invite.email}
                              </p>

                            </div>

                          </div>

                        </td>

                        <td className={`${tableCellClass} whitespace-nowrap text-xs text-[var(--ct-muted)]`}>

                          {formatDate(
                            invite.createdAt
                          )}

                        </td>

                        <td className={`${tableCellClass} whitespace-nowrap text-xs text-[var(--ct-muted)]`}>

                          {formatDate(
                            invite.expiresAt
                          )}

                        </td>

                        <td className={tableCellClass}>

                          <InviteStatusBadge
                            status={status}
                          />

                        </td>

                        <td className={`${tableCellClass} text-right`}>

                          <button
                            type="button"
                            id={`delete-invite-${invite.id}`}
                            title="Delete invitation"
                            aria-label={`Delete invitation for ${invite.name}`}
                            disabled={
                              deleting ||
                              inviteLoading
                            }
                            onClick={() =>
                              setDeleteTarget(invite)
                            }
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[var(--ct-muted)] transition-colors hover:bg-red-500/10 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                          >

                            <Trash2 size={16} />

                          </button>

                        </td>

                      </tr>
                    );

                  })}

                </tbody>

              </table>

            </div>

          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ct-border)] px-5 py-3 text-xs text-[var(--ct-muted)]">

            <span>

              {invitesError || invitesLoading
                ? "Invitation records unavailable"
                : `${filteredInvites.length} of ${invites.length} invitations`}

            </span>

            <span>
              Staff registration records
            </span>

          </div>

        </section>

        {/* ========================================
            INVITE NEW STAFF
        ======================================== */}

        <section
          ref={inviteSectionRef}
          className={`${cardClass} scroll-mt-24 overflow-hidden`}
        >

          <div className="flex items-start gap-3 border-b border-[var(--ct-border)] p-5">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[var(--ct-active)] text-[var(--ct-muted)]">

              <UserPlus
                size={20}
                strokeWidth={1.8}
              />

            </div>

            <div>

              <h2 className="text-sm font-semibold">
                Invite new staff
              </h2>

              <p className="mt-1 text-xs leading-5 text-[var(--ct-muted)]">
                Generate a registration link for a
                new campus staff member.
              </p>

            </div>

          </div>

          <div className="space-y-5 p-5 md:p-6">

            <form
              onSubmit={handleGenerateInvite}
              className="space-y-5"
            >

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                {/* STAFF NAME */}

                <div>

                  <label
                    htmlFor="invite-name"
                    className="mb-2 block text-xs font-medium"
                  >

                    Staff name

                    <span className="ml-1 text-red-500">
                      *
                    </span>

                  </label>

                  <div className="relative">

                    <UserRound
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ct-muted)]"
                    />

                    <input
                      ref={nameInputRef}
                      id="invite-name"
                      type="text"
                      value={inviteName}
                      disabled={inviteLoading}
                      onChange={(event) =>
                        setInviteName(
                          event.target.value
                        )
                      }
                      placeholder="Enter full name"
                      autoComplete="off"
                      required
                      className={`${inputClass} !pl-9`}
                    />

                  </div>

                </div>

                {/* STAFF EMAIL */}

                <div>

                  <label
                    htmlFor="invite-email"
                    className="mb-2 block text-xs font-medium"
                  >

                    Email address

                    <span className="ml-1 text-red-500">
                      *
                    </span>

                  </label>

                  <div className="relative">

                    <Mail
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ct-muted)]"
                    />

                    <input
                      id="invite-email"
                      type="email"
                      value={inviteEmail}
                      disabled={inviteLoading}
                      onChange={(event) =>
                        setInviteEmail(
                          event.target.value
                        )
                      }
                      placeholder="name@campus.edu"
                      autoComplete="off"
                      required
                      className={`${inputClass} !pl-9`}
                    />

                  </div>

                </div>

              </div>

              {/* GENERATE BUTTON */}

              <button
                id="generate-invite-btn"
                type="submit"
                disabled={
                  inviteLoading ||
                  deleting ||
                  !inviteName.trim() ||
                  !inviteEmail.trim()
                }
                className={primaryButtonClass}
              >

                {inviteLoading ? (

                  <Loader2
                    size={16}
                    className="animate-spin"
                  />

                ) : (

                  <Link2 size={16} />

                )}

                {inviteLoading
                  ? "Generating invitation..."
                  : "Generate invite link"}

              </button>

            </form>

            {/* ========================================
                GENERATED LINK RESULT
            ======================================== */}

            {generatedLink && (

              <div
                role="status"
                className="space-y-4 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4"
              >

                <div className="flex items-start gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">

                    <CheckCircle2 size={20} />

                  </div>

                  <div>

                    <h3 className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                      Invitation generated successfully
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-[var(--ct-muted)]">
                      Share this registration link privately
                      with the intended staff member.
                    </p>

                  </div>

                </div>

                {/* LINK FIELD */}

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">

                  <input
                    type="text"
                    readOnly
                    aria-label="Generated invitation link"
                    value={generatedLink}
                    onFocus={(event) =>
                      event.target.select()
                    }
                    className={`${inputClass} flex-1 font-mono !text-xs`}
                  />

                  <button
                    type="button"
                    id="copy-invite-link-btn"
                    onClick={() => void handleCopy()}
                    className={`${buttonClass} shrink-0 !py-2.5`}
                  >

                    {copied ? (

                      <Check
                        size={15}
                        className="text-emerald-500"
                      />

                    ) : (

                      <Copy size={15} />

                    )}

                    {copied
                      ? "Copied!"
                      : "Copy link"}

                  </button>

                </div>

                <div className="flex items-center gap-2 text-xs text-[var(--ct-muted)]">

                  <Clock3 size={14} />

                  This link expires in 24 hours.

                </div>

              </div>

            )}

            {/* INVITATION INFORMATION */}

            <div className="flex items-start gap-3 rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)] p-4">

              <ShieldCheck
                size={19}
                className="mt-0.5 shrink-0 text-[var(--ct-muted)]"
              />

              <div>

                <h3 className="text-xs font-medium">
                  Invitation-based registration
                </h3>

                <p className="mt-1 text-xs leading-6 text-[var(--ct-muted)]">
                  Staff members register using the generated
                  invitation link. Share links only with
                  their intended recipients. Invitations
                  expire after 24 hours.
                </p>

              </div>

            </div>

          </div>

        </section>

        {/* ========================================
            FOOTER
        ======================================== */}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ct-border)] py-4 text-xs text-[var(--ct-muted)]">

          <div className="flex items-center gap-2">

            <Users size={14} />

            CampusTrack Staff Management

          </div>

          <span>
            Campus Service Management System
          </span>

        </footer>

      </div>

      {/* ========================================
          DELETE CONFIRMATION MODAL
      ======================================== */}

      {deleteTarget && (

        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => {

            if (!deleting) {

              setDeleteTarget(null);

            }

          }}
        >

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-invite-title"
            onClick={(event) =>
              event.stopPropagation()
            }
            className={`${cardClass} w-full max-w-md text-[var(--ct-text)]`}
          >

            <div className="p-6">

              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-red-500/10 text-red-500">

                <AlertTriangle
                  size={24}
                  strokeWidth={1.7}
                />

              </div>

              <h2
                id="delete-invite-title"
                className="text-lg font-semibold tracking-tight"
              >

                Delete invitation?

              </h2>

              <p className="mt-3 text-sm leading-6 text-[var(--ct-muted)]">

                Are you sure you want to delete
                the invitation for{" "}

                <span className="font-medium text-[var(--ct-text)]">
                  {deleteTarget.name}
                </span>

                ?

              </p>

              <div className="mt-4 space-y-2 rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)] p-3">

                <p className="text-xs font-medium">
                  {deleteTarget.name}
                </p>

                <p className="break-all text-xs text-[var(--ct-muted)]">
                  {deleteTarget.email}
                </p>

                <InviteStatusBadge
                  status={getInviteStatus(deleteTarget)}
                />

              </div>

              <p className="mt-4 text-xs leading-5 text-[var(--ct-muted)]">
                This action cannot be undone.
                Any unused invitation link may
                become invalid.
              </p>

            </div>

            <div className="flex justify-end gap-2 border-t border-[var(--ct-border)] px-6 py-4">

              <button
                type="button"
                disabled={deleting}
                onClick={() =>
                  setDeleteTarget(null)
                }
                className={buttonClass}
              >

                Cancel

              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={() =>
                  void handleDeleteInvite()
                }
                className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {deleting ? (

                  <Loader2
                    size={14}
                    className="animate-spin"
                  />

                ) : (

                  <Trash2 size={14} />

                )}

                {deleting
                  ? "Deleting..."
                  : "Delete invitation"}

              </button>

            </div>

          </section>

        </div>

      )}

    </DashboardLayout>
  );
}

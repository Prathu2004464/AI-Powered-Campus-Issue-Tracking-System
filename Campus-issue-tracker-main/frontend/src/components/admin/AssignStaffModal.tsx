
import {
  useEffect,
  useState,
  useRef,
} from "react";

import toast from "react-hot-toast";

import {
  UserRoundPlus,
  UserCheck,
  Users,
  Search,
  X,
  CheckCircle2,
  Circle,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Info,
} from "lucide-react";

import { getStaffList } from "../../api/adminApi";
import { assignStaff } from "../../api/issueApi";

import type { User } from "../../types/user";

/* ========================================
   TYPES
======================================== */

interface Props {
  isOpen: boolean;
  issueId: string;
  onClose: () => void;
  onAssigned: () => void;
}

/* ========================================
   HELPER FUNCTIONS
======================================== */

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

/* ========================================
   MAIN COMPONENT
======================================== */

export default function AssignStaffModal({
  isOpen,
  issueId,
  onClose,
  onAssigned,
}: Props) {

  const [staff, setStaff] =
    useState<User[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [selected, setSelected] =
    useState("");

  const [assigning, setAssigning] =
    useState(false);

  const [search, setSearch] =
    useState("");

  const [error, setError] =
    useState(false);

  const [reload, setReload] =
    useState(0);

  const searchRef =
    useRef<HTMLInputElement>(null);

  /* ========================================
     LOAD STAFF MEMBERS
  ======================================== */

  useEffect(() => {

    if (!isOpen) return;

    let active = true;

    setLoading(true);
    setError(false);
    setSelected("");
    setSearch("");
    setStaff([]);

    getStaffList()
      .then((data) => {

        if (active) {
          setStaff(data);
        }

      })
      .catch(() => {

        if (active) {

          setError(true);

          toast.error(
            "Failed to load staff"
          );

        }

      })
      .finally(() => {

        if (active) {
          setLoading(false);
        }

      });

    return () => {
      active = false;
    };

  }, [isOpen, issueId, reload]);

  /* ========================================
     KEYBOARD CONTROL
  ======================================== */

  useEffect(() => {

    if (!isOpen) return;

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {

      if (
        event.key === "Escape" &&
        !assigning
      ) {

        onClose();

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

  }, [isOpen, assigning, onClose]);

  /* ========================================
     AUTO FOCUS
  ======================================== */

  useEffect(() => {

    if (isOpen && !loading && !error) {

      searchRef.current?.focus();

    }

  }, [isOpen, loading, error]);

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

  const selectedStaff = staff.find(
    (member) => member.id === selected
  );

  /* ========================================
     ASSIGN STAFF
  ======================================== */

  const handleAssign = async () => {

    if (assigning || loading || error) {
      return;
    }

    if (!selectedStaff) {

      toast.error(
        "Please select a staff member"
      );

      return;

    }

    setAssigning(true);

    try {

      await assignStaff(
        issueId,
        selected
      );

      toast.success(
        "Staff assigned successfully"
      );

      onAssigned();
      onClose();

    } catch (error) {

      const message = (
        error as {
          response?: {
            data?: {
              message?: string;
            };
          };
        }
      )?.response?.data?.message;

      toast.error(
        message || "Failed to assign staff"
      );

    } finally {

      setAssigning(false);

    }

  };

  if (!isOpen) return null;

  /* ========================================
     MODAL INTERFACE
  ======================================== */

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={() => {

        if (!assigning) {
          onClose();
        }

      }}
    >

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="assign-staff-title"
        aria-describedby="assign-staff-description"
        onClick={(event) =>
          event.stopPropagation()
        }
        className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-lg border border-[var(--ct-border)] bg-[var(--ct-surface)] text-[var(--ct-text)] shadow-2xl"
      >

        {/* ========================================
            MODAL HEADER
        ======================================== */}

        <header className="flex shrink-0 items-start gap-3 border-b border-[var(--ct-border)] p-5">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--ct-border)] bg-[var(--ct-active)] text-[var(--ct-muted)]">

            <UserRoundPlus
              size={21}
              strokeWidth={1.7}
            />

          </div>

          <div className="min-w-0 flex-1">

            <h2
              id="assign-staff-title"
              className="text-base font-semibold tracking-tight"
            >
              Assign staff member
            </h2>

            <p
              id="assign-staff-description"
              className="mt-1 text-xs leading-5 text-[var(--ct-muted)]"
            >
              Select a staff member to handle
              this issue.
            </p>

          </div>

          <button
            type="button"
            aria-label="Close modal"
            disabled={assigning}
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--ct-muted)] transition-colors hover:bg-[var(--ct-surface-hover)] hover:text-[var(--ct-text)] disabled:cursor-not-allowed disabled:opacity-40"
          >

            <X size={18} />

          </button>

        </header>

        {/* ========================================
            MODAL CONTENT
        ======================================== */}

        <div className="min-h-0 flex-1 overflow-y-auto p-5">

          {loading ? (

            /* LOADING STATE */

            <div className="flex min-h-[240px] flex-col items-center justify-center gap-3">

              <Loader2
                size={25}
                className="animate-spin text-[var(--ct-muted)]"
              />

              <p className="text-sm text-[var(--ct-muted)]">
                Loading staff members...
              </p>

            </div>

          ) : error ? (

            /* ERROR STATE */

            <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 text-center">

              <AlertTriangle
                size={28}
                className="text-red-500"
              />

              <h3 className="text-sm font-semibold">
                Unable to load staff
              </h3>

              <p className="text-xs text-[var(--ct-muted)]">
                Please try loading the staff list again.
              </p>

              <button
                type="button"
                onClick={() =>
                  setReload((value) => value + 1)
                }
                className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[var(--ct-border)] px-3 py-2 text-xs font-medium hover:bg-[var(--ct-surface-hover)]"
              >

                <RefreshCw size={14} />

                Try again

              </button>

            </div>

          ) : (

            <div className="space-y-4">

              {/* ========================================
                  SEARCH FIELD
              ======================================== */}

              <div className="relative">

                <Search
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ct-muted)]"
                />

                <input
                  ref={searchRef}
                  type="text"
                  value={search}
                  disabled={assigning}
                  aria-label="Search staff members"
                  placeholder="Search by name or email..."
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  className="w-full rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)] py-2.5 pl-10 pr-10 text-sm text-[var(--ct-text)] outline-none transition-colors placeholder:text-[var(--ct-muted)] focus:border-[var(--ct-muted)] disabled:opacity-50"
                />

                {search && (

                  <button
                    type="button"
                    aria-label="Clear search"
                    disabled={assigning}
                    onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--ct-muted)] hover:text-[var(--ct-text)]"
                  >

                    <X size={15} />

                  </button>

                )}

              </div>

              {/* ========================================
                  STAFF LIST HEADER
              ======================================== */}

              <div className="flex items-center justify-between gap-3">

                <p className="text-xs font-medium">
                  Available staff
                </p>

                <span className="text-xs tabular-nums text-[var(--ct-muted)]">

                  {filteredStaff.length} of{" "}
                  {staff.length} members

                </span>

              </div>

              {/* ========================================
                  STAFF SELECTION LIST
              ======================================== */}

              <div
                role="radiogroup"
                aria-label="Select staff member"
                className="max-h-[300px] space-y-2 overflow-y-auto pr-1"
              >

                {filteredStaff.length === 0 ? (

                  <div className="flex min-h-[200px] flex-col items-center justify-center px-4 text-center">

                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--ct-border)] bg-[var(--ct-active)] text-[var(--ct-muted)]">

                      <Users size={24} />

                    </div>

                    <h3 className="text-sm font-medium">

                      {search
                        ? "No matching staff"
                        : "No staff members found"}

                    </h3>

                    <p className="mt-2 text-xs leading-5 text-[var(--ct-muted)]">

                      {search
                        ? "Try searching with another name or email."
                        : "Invite staff members before assigning issues."}

                    </p>

                  </div>

                ) : (

                  filteredStaff.map((member) => {

                    const isSelected =
                      selected === member.id;

                    return (
                      <label
                        key={member.id}
                        className={`relative flex items-center gap-3 rounded-md border p-3 transition-colors focus-within:ring-1 focus-within:ring-[var(--ct-muted)] ${
                          assigning
                            ? "cursor-not-allowed opacity-70"
                            : "cursor-pointer"
                        } ${
                          isSelected
                            ? "border-[var(--ct-muted)] bg-[var(--ct-active)]"
                            : "border-[var(--ct-border)] bg-[var(--ct-surface)] hover:bg-[var(--ct-surface-hover)]"
                        }`}
                      >

                        {/* RADIO INPUT */}

                        <input
                          type="radio"
                          name="staffMember"
                          value={member.id}
                          checked={isSelected}
                          disabled={assigning}
                          onChange={() =>
                            setSelected(member.id)
                          }
                          className="sr-only"
                        />

                        {/* STAFF AVATAR */}

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)] text-xs font-semibold">

                          {getInitials(member.name)}

                        </div>

                        {/* STAFF DETAILS */}

                        <div className="min-w-0 flex-1">

                          <p className="truncate text-sm font-medium text-[var(--ct-text)]">

                            {member.name}

                          </p>

                          <p className="mt-1 truncate text-xs text-[var(--ct-muted)]">

                            {member.email}

                          </p>

                        </div>

                        {/* SELECTION INDICATOR */}

                        {isSelected ? (

                          <CheckCircle2
                            size={19}
                            strokeWidth={1.8}
                            className="shrink-0 text-[var(--ct-text)]"
                          />

                        ) : (

                          <Circle
                            size={19}
                            strokeWidth={1.5}
                            className="shrink-0 text-[var(--ct-muted)]"
                          />

                        )}

                      </label>
                    );

                  })

                )}

              </div>

              {/* ========================================
                  SELECTION SUMMARY
              ======================================== */}

              <div className="flex items-start gap-2.5 rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)] p-3">

                {selectedStaff ? (

                  <UserCheck
                    size={17}
                    className="mt-0.5 shrink-0 text-[var(--ct-muted)]"
                  />

                ) : (

                  <Info
                    size={17}
                    className="mt-0.5 shrink-0 text-[var(--ct-muted)]"
                  />

                )}

                <div className="min-w-0">

                  {selectedStaff ? (

                    <>

                      <p className="text-xs font-medium">
                        Selected staff member
                      </p>

                      <p className="mt-1 break-words text-xs text-[var(--ct-muted)]">

                        {selectedStaff.name}

                        {" · "}

                        {selectedStaff.email}

                      </p>

                    </>

                  ) : (

                    <p className="text-xs leading-5 text-[var(--ct-muted)]">
                      Select a staff member from the
                      list to continue.
                    </p>

                  )}

                </div>

              </div>

            </div>

          )}

        </div>

        {/* ========================================
            MODAL FOOTER
        ======================================== */}

        <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-[var(--ct-border)] px-5 py-4">

          <button
            type="button"
            disabled={assigning}
            onClick={onClose}
            className="inline-flex cursor-pointer items-center justify-center rounded-md border border-[var(--ct-border)] bg-[var(--ct-surface)] px-4 py-2.5 text-xs font-medium text-[var(--ct-text)] transition-colors hover:bg-[var(--ct-surface-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >

            Cancel

          </button>

          <button
            type="button"
            disabled={
              !selectedStaff ||
              loading ||
              error ||
              assigning
            }
            onClick={() => void handleAssign()}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-md bg-[var(--ct-text)] px-4 py-2.5 text-xs font-medium text-[var(--ct-background)] transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
          >

            {assigning ? (

              <Loader2
                size={16}
                className="animate-spin"
              />

            ) : (

              <UserCheck size={16} />

            )}

            {assigning
              ? "Assigning..."
              : "Assign staff"}

          </button>

        </footer>

      </section>

    </div>
  );
}

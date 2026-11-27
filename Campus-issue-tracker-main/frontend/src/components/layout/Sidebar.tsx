
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Plus,
  Inbox,
  Wrench,
  BarChart3,
  MapPin,
  Users,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Building2,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

const studentLinks = [
  {
    to: "/student",
    label: "Overview",
    icon: LayoutDashboard,
  },
  {
    to: "/my-issues",
    label: "My issues",
    icon: Inbox,
  },
  {
    to: "/raise-issue",
    label: "New issue",
    icon: Plus,
  },
];

const staffLinks = [
  {
    to: "/staff",
    label: "Overview",
    icon: LayoutDashboard,
  },
  {
    to: "/assigned",
    label: "Assigned issues",
    icon: Wrench,
  },
];

const adminLinks = [
  {
    to: "/admin",
    label: "Overview",
    icon: LayoutDashboard,
  },
  {
    to: "/all-issues",
    label: "All issues",
    icon: Inbox,
  },
  {
    to: "/analytics",
    label: "Analytics",
    icon: BarChart3,
  },
  {
    to: "/admin/locations",
    label: "Locations",
    icon: MapPin,
  },
  {
    to: "/admin/staff",
    label: "Staff management",
    icon: Users,
  },
];

const linksByRole: Record<string, typeof studentLinks> = {
  STUDENT: studentLinks,
  STAFF: staffLinks,
  ADMIN: adminLinks,
};

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  collapsed?: boolean;
  onCollapse?: () => void;
}

export default function Sidebar({
  open,
  onClose,
  collapsed = false,
  onCollapse,
}: SidebarProps) {
  const { user } = useAuth();

  const links = user
    ? linksByRole[user.role] || []
    : [];

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name[0])
      .join("")
      .toUpperCase() || "U";

  return (
    <>
      {/* Mobile overlay */}

      {open && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={onClose}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50
          flex h-dvh w-60 shrink-0 flex-col
          border-r transition-all duration-200
          md:sticky md:top-14 md:z-30
          md:h-[calc(100dvh-56px)]
          md:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full"}
          ${collapsed ? "md:w-16" : "md:w-60"}
        `}
        style={{
          background: "var(--ct-sidebar)",
          borderColor: "var(--ct-border)",
          color: "var(--ct-text)",
        }}
      >

        {/* Workspace header */}

        <div
          className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-3"
          style={{ borderColor: "var(--ct-border)" }}
        >

          <div
            className={`flex min-w-0 items-center gap-2 ${
              collapsed ? "md:hidden" : ""
            }`}
          >

            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border"
              style={{
                background: "var(--ct-surface)",
                borderColor: "var(--ct-border)",
              }}
            >
              <Building2 size={17} strokeWidth={1.7} />
            </div>

            <div className="min-w-0">

              <p className="truncate text-xs font-semibold">
                Campus workspace
              </p>

              <p className="ct-muted text-[11px]">
                Service management
              </p>

            </div>

          </div>

          {/* Desktop collapse button */}

          {onCollapse && (
            <button
              type="button"
              onClick={onCollapse}
              className={`ct-icon-button hidden md:inline-flex ${
                collapsed ? "mx-auto" : ""
              }`}
              title={
                collapsed
                  ? "Expand sidebar"
                  : "Collapse sidebar"
              }
              aria-label={
                collapsed
                  ? "Expand sidebar"
                  : "Collapse sidebar"
              }
            >
              {collapsed ? (
                <PanelLeftOpen size={17} />
              ) : (
                <PanelLeftClose size={17} />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="ct-icon-button !flex md:!hidden"
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>

        </div>

        {/* Navigation */}

        <nav
          aria-label="Main navigation"
          className="flex-1 overflow-y-auto px-2 py-5"
        >

          <p
            className={`ct-muted mb-2 px-3 text-[11px] font-medium ${
              collapsed ? "md:hidden" : ""
            }`}
          >
            Workspace
          </p>

          <div className="space-y-1">

            {links.map((link) => {
              const Icon = link.icon;

              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end
                  onClick={onClose}
                  title={link.label}
                  aria-label={link.label}
                  className={({ isActive }) =>
                    `ct-nav-item ${
                      isActive ? "active" : ""
                    } ${
                      collapsed
                        ? "md:justify-center md:px-0"
                        : ""
                    }`
                  }
                >

                  <Icon
                    size={17}
                    strokeWidth={1.7}
                    className="shrink-0"
                  />

                  <span
                    className={`truncate ${
                      collapsed ? "md:hidden" : ""
                    }`}
                  >
                    {link.label}
                  </span>

                </NavLink>
              );
            })}

          </div>

        </nav>

        {/* Bottom user profile */}

        {user && (
          <div
            className="border-t p-3"
            style={{ borderColor: "var(--ct-border)" }}
          >

            <div
              className={`flex items-center gap-2.5 ${
                collapsed ? "md:justify-center" : ""
              }`}
            >

              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-semibold"
                style={{
                  background: "var(--ct-active)",
                  color: "var(--ct-text)",
                }}
              >
                {initials}
              </div>

              <div
                className={`min-w-0 flex-1 ${
                  collapsed ? "md:hidden" : ""
                }`}
              >

                <p className="truncate text-xs font-medium">
                  {user.name}
                </p>

                <p className="ct-muted text-[11px] capitalize">
                  {user.role.toLowerCase()} account
                </p>

              </div>

            </div>

          </div>
        )}

        {/* Version */}

        <div
          className={`ct-muted px-4 pb-3 text-[10px] ${
            collapsed ? "md:hidden" : ""
          }`}
        >
          CampusTrack v2.0
        </div>

      </aside>
    </>
  );
}

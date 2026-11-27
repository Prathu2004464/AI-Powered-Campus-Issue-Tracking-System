
import { useNavigate } from "react-router-dom";

import {
  Menu,
  Moon,
  Sun,
  LogOut,
  GraduationCap,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../context/ThemeContext";

interface NavbarProps {
  onMenuToggle: () => void;
}

export default function Navbar({
  onMenuToggle,
}: NavbarProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name[0])
      .join("")
      .toUpperCase() || "U";

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const workspace =
    user?.role === "ADMIN"
      ? "Administration"
      : user?.role === "STAFF"
      ? "Staff workspace"
      : "Student workspace";

  return (
    <header
      className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between border-b px-4 md:px-6"
      style={{
        background: "var(--ct-surface)",
        borderColor: "var(--ct-border)",
        color: "var(--ct-text)",
      }}
    >
      {/* Left navigation */}

      <div className="flex min-w-0 items-center gap-3">

        <button
          type="button"
          onClick={onMenuToggle}
          className="ct-icon-button !flex md:!hidden"
          aria-label="Open navigation"
        >
          <Menu size={19} />
        </button>

        {/* Brand */}

        <div className="flex shrink-0 items-center gap-2">

          <div
            className="flex h-8 w-8 items-center justify-center rounded-md"
            style={{
              background: "var(--ct-text)",
              color: "var(--ct-background)",
            }}
          >
            <GraduationCap size={19} strokeWidth={1.8} />
          </div>

          <span className="text-sm font-semibold tracking-tight">
            CampusTrack
          </span>

        </div>

        {/* Workspace breadcrumb */}

        <div className="hidden items-center gap-2 sm:flex">

          <ChevronRight
            size={15}
            className="ct-muted"
          />

          <span className="ct-muted text-xs">
            {workspace}
          </span>

        </div>

      </div>

      {/* Right controls */}

      <div className="flex shrink-0 items-center gap-2">

        <button
          type="button"
          onClick={toggleTheme}
          className="ct-icon-button"
          aria-label="Toggle color theme"
          title="Toggle color theme"
        >
          {theme === "dark" ? (
            <Sun size={18} strokeWidth={1.7} />
          ) : (
            <Moon size={18} strokeWidth={1.7} />
          )}
        </button>

        {user && (
          <>
            <div
              className="mx-1 h-6 w-px"
              style={{ background: "var(--ct-border)" }}
            />

            {/* User profile */}

            <div className="flex items-center gap-2.5">

              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                style={{
                  background: "var(--ct-active)",
                  color: "var(--ct-text)",
                }}
              >
                {initials}
              </div>

              <div className="hidden max-w-40 sm:block">

                <p className="truncate text-xs font-semibold">
                  {user.name}
                </p>

                <p className="ct-muted text-[11px] capitalize">
                  {user.role.toLowerCase()}
                </p>

              </div>

            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="ct-icon-button"
              aria-label="Logout"
              title="Logout"
            >
              <LogOut size={17} strokeWidth={1.7} />
            </button>
          </>
        )}

      </div>

    </header>
  );
}

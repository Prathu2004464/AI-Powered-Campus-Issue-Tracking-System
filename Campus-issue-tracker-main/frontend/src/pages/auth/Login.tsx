
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import toast from "react-hot-toast";

import {
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  Clock3,
  CheckCircle2,
  Activity,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  Users,
} from "lucide-react";

import { login as loginApi } from "../../api/authApi";
import { useAuth } from "../../hooks/useAuth";
import Logo from "../../components/common/logo";
import type { Role } from "../../types/user";

interface LoginForm {
  email: string;
  password: string;
}

const roleRedirects: Record<Role, string> = {
  STUDENT: "/student",
  STAFF: "/staff",
  ADMIN: "/admin",
};

/* Demo accounts */

const demoAccounts = [
  {
    role: "Administrator",
    email: "admin@campus.edu",
    password: "admin123",
  },
  {
    role: "Staff",
    email: "staff@campus.edu",
    password: "staff123",
  },
  {
    role: "Student",
    email: "student@campus.edu",
    password: "student123",
  },
];

/* Shared input styles */

const inputClass =
  "w-full rounded-lg border py-3 pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-[var(--ct-muted)] focus:border-[var(--ct-muted)]";

const inputStyle = {
  backgroundColor: "var(--ct-background)",
  borderColor: "var(--ct-border)",
  color: "var(--ct-text)",
};

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>();

  /* ========================================
     AUTHENTICATION
  ======================================== */

  const onSubmit = async ({
    email,
    password,
  }: LoginForm) => {
    setLoading(true);

    try {
      const { user, token } = await loginApi(
        email,
        password
      );

      login(user, token);

      toast.success(`Welcome back, ${user.name}!`);

      navigate(roleRedirects[user.role]);
    } catch (err: unknown) {
      const msg =
        (
          err as {
            response?: {
              data?: {
                message?: string;
              };
            };
          }
        )?.response?.data?.message || "Login failed";

      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  /* ========================================
     DEMO ACCOUNT AUTOFILL
  ======================================== */

  const fillDemoAccount = (
    email: string,
    password: string
  ) => {
    setValue("email", email, {
      shouldValidate: true,
    });

    setValue("password", password, {
      shouldValidate: true,
    });
  };

  /* ========================================
     PAGE INTERFACE
  ======================================== */

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: "var(--ct-background)",
        color: "var(--ct-text)",
      }}
    >
      <div className="grid min-h-screen lg:grid-cols-[1fr_1fr]">

        {/* ========================================
            LEFT BRAND PANEL
        ======================================== */}

        <aside
          className="hidden flex-col justify-between border-r p-10 lg:flex xl:p-14"
          style={{
            backgroundColor: "var(--ct-surface)",
            borderColor: "var(--ct-border)",
          }}
        >
          {/* Brand logo */}

          <Logo size="md" showSubtitle />

          {/* Main content */}

          <div className="mx-auto w-full max-w-lg py-12">

            <p className="ct-muted mb-5 text-xs font-medium uppercase tracking-[0.18em]">
              Campus service management
            </p>

            <h1 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
              Report.
              <br />
              Track.
              <br />
              Resolve.
            </h1>

            <p className="ct-muted mt-5 max-w-md text-sm leading-7">
              One centralized workspace for students,
              staff and administrators to report,
              manage and resolve campus issues.
            </p>

            {/* ========================================
                WORKFLOW PREVIEW
            ======================================== */}

            <div
              className="mt-9 rounded-lg border p-5"
              style={{
                backgroundColor: "var(--ct-background)",
                borderColor: "var(--ct-border)",
              }}
            >
              <div
                className="flex items-center justify-between border-b pb-4"
                style={{
                  borderColor: "var(--ct-border)",
                }}
              >
                <div>
                  <h2 className="text-sm font-semibold">
                    Resolution workflow
                  </h2>

                  <p className="ct-muted mt-1 text-xs">
                    From reporting to resolution.
                  </p>
                </div>

                <Activity
                  size={19}
                  strokeWidth={1.7}
                  className="ct-muted"
                />
              </div>

              <div className="space-y-5 pt-5">

                {/* Submitted */}

                <div className="flex items-center gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md"
                    style={{
                      backgroundColor: "var(--ct-active)",
                      color: "var(--ct-muted)",
                    }}
                  >
                    <ClipboardList size={17} />
                  </div>

                  <div className="flex-1">
                    <p className="text-xs font-medium">
                      Issue submitted
                    </p>

                    <p className="ct-muted mt-1 text-xs">
                      Report registered successfully
                    </p>
                  </div>

                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: "var(--ct-info)",
                    }}
                  />
                </div>

                {/* In progress */}

                <div className="flex items-center gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md"
                    style={{
                      backgroundColor: "var(--ct-active)",
                      color: "var(--ct-muted)",
                    }}
                  >
                    <Clock3 size={17} />
                  </div>

                  <div className="flex-1">
                    <p className="text-xs font-medium">
                      In progress
                    </p>

                    <p className="ct-muted mt-1 text-xs">
                      Assigned to the relevant staff
                    </p>
                  </div>

                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: "var(--ct-warning)",
                    }}
                  />
                </div>

                {/* Resolved */}

                <div className="flex items-center gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md"
                    style={{
                      backgroundColor: "var(--ct-active)",
                      color: "var(--ct-muted)",
                    }}
                  >
                    <CheckCircle2 size={17} />
                  </div>

                  <div className="flex-1">
                    <p className="text-xs font-medium">
                      Issue resolved
                    </p>

                    <p className="ct-muted mt-1 text-xs">
                      Request successfully completed
                    </p>
                  </div>

                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: "var(--ct-success)",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Platform features */}

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3">

              <div className="ct-muted flex items-center gap-2 text-xs">
                <ShieldCheck size={15} />
                Secure access
              </div>

              <div className="ct-muted flex items-center gap-2 text-xs">
                <Sparkles size={15} />
                AI assistance
              </div>

              <div className="ct-muted flex items-center gap-2 text-xs">
                <Activity size={15} />
                Issue tracking
              </div>
            </div>
          </div>

          {/* Left footer */}

          <div
            className="flex flex-wrap items-center justify-between gap-3 border-t pt-5"
            style={{
              borderColor: "var(--ct-border)",
            }}
          >
            <p className="ct-muted text-xs">
              © {new Date().getFullYear()} CampusTrack
            </p>

            <p className="ct-muted text-xs">
              CampusTrack v2.0
            </p>
          </div>
        </aside>

        {/* ========================================
            RIGHT LOGIN PANEL
        ======================================== */}

        <main className="flex min-w-0 flex-col px-6 py-8 sm:px-10 lg:px-14">

          {/* Mobile logo */}

          <div className="mb-10 lg:hidden">
            <Logo size="md" showSubtitle />
          </div>

          {/* Top label */}

          <div className="hidden justify-end lg:flex">
            <span
              className="ct-muted inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs"
              style={{
                borderColor: "var(--ct-border)",
              }}
            >
              <ShieldCheck size={14} />
              Authentication
            </span>
          </div>

          {/* Login content */}

          <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">

            {/* Heading */}

            <div className="mb-8">

              <div className="mb-6 hidden lg:block">
                <Logo size="lg" showText={false} />
              </div>

              <h2 className="text-3xl font-semibold tracking-tight">
                Welcome back
              </h2>

              <p className="ct-muted mt-2 text-sm leading-6">
                Sign in to your CampusTrack workspace.
              </p>
            </div>

            {/* ========================================
                LOGIN FORM
            ======================================== */}

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-5"
            >

              {/* EMAIL */}

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium"
                >
                  Email address
                </label>

                <div className="relative">

                  <Mail
                    size={17}
                    strokeWidth={1.7}
                    className="ct-muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                  />

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@campus.edu"
                    className={inputClass}
                    style={{
                      ...inputStyle,
                      borderColor: errors.email
                        ? "var(--ct-danger)"
                        : "var(--ct-border)",
                    }}
                    {...register("email", {
                      required: "Email is required",
                    })}
                  />
                </div>

                {errors.email && (
                  <p className="mt-2 text-xs text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* PASSWORD */}

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium"
                >
                  Password
                </label>

                <div className="relative">

                  <Lock
                    size={17}
                    strokeWidth={1.7}
                    className="ct-muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className={`${inputClass} !pr-11`}
                    style={{
                      ...inputStyle,
                      borderColor: errors.password
                        ? "var(--ct-danger)"
                        : "var(--ct-border)",
                    }}
                    {...register("password", {
                      required: "Password is required",
                    })}
                  />

                  <button
                    type="button"
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    onClick={() =>
                      setShowPassword((prev) => !prev)
                    }
                    className="ct-muted absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer hover:!text-[var(--ct-text)]"
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-2 text-xs text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* MONOCHROME SIGN IN BUTTON */}

              <button
                type="submit"
                disabled={loading}
                className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                style={{
                  backgroundColor: "var(--ct-text)",
                  color: "var(--ct-background)",
                }}
              >
                {loading ? (
                  <>
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            {/* Registration link */}

            <p className="ct-muted mt-6 text-center text-sm">
              New to CampusTrack?{" "}

              <Link
                to="/register"
                className="font-semibold underline-offset-4 hover:underline"
                style={{
                  color: "var(--ct-text)",
                }}
              >
                Create account
              </Link>
            </p>

            {/* ========================================
                DEMO ACCOUNTS
            ======================================== */}

            <section
              className="mt-8 overflow-hidden rounded-lg border"
              style={{
                backgroundColor: "var(--ct-surface)",
                borderColor: "var(--ct-border)",
              }}
            >
              <div
                className="flex items-center gap-2.5 border-b p-4"
                style={{
                  borderColor: "var(--ct-border)",
                }}
              >
                <Users
                  size={17}
                  strokeWidth={1.7}
                  className="ct-muted"
                />

                <div>
                  <h3 className="text-xs font-semibold">
                    Demo accounts
                  </h3>

                  <p className="ct-muted mt-1 text-xs">
                    Select an account to explore the platform.
                  </p>
                </div>
              </div>

              {demoAccounts.map((account, index) => (
                <button
                  key={account.role}
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    fillDemoAccount(
                      account.email,
                      account.password
                    )
                  }
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--ct-surface-hover)] disabled:opacity-50"
                  style={{
                    borderBottom:
                      index < demoAccounts.length - 1
                        ? "1px solid var(--ct-border)"
                        : "none",
                  }}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium">
                      {account.role}
                    </p>

                    <p className="ct-muted mt-1 truncate text-xs">
                      {account.email}
                    </p>
                  </div>

                  <div className="ct-muted flex shrink-0 items-center gap-1.5 text-xs">
                    Use account

                    <ArrowUpRight size={13} />
                  </div>
                </button>
              ))}
            </section>
          </div>

          {/* Right footer */}

          <footer className="ct-muted flex items-center justify-center gap-2 py-3 text-xs">
            <ShieldCheck size={14} />
            Secure campus authentication
          </footer>
        </main>
      </div>
    </div>
  );
}

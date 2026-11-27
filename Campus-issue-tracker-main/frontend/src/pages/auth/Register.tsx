
import {
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ClipboardList,
  Activity,
  Loader2,
  AlertTriangle,
  UserRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  GraduationCap,
  CheckCircle2,
} from "lucide-react";

import { useForm } from "react-hook-form";

import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";

import { register as registerApi } from "../../api/authApi";

import {
  validateInviteToken,
  registerWithToken,
} from "../../api/inviteApi";

import { useAuth } from "../../hooks/useAuth";
import Logo from "../../components/common/logo";
import type { Role } from "../../types/user";

/* ========================================
   FORM TYPES
======================================== */

interface StudentRegisterForm {
  name: string;
  email: string;
  password: string;
}

interface StaffRegisterForm {
  name: string;
  password: string;
}

interface TokenInfo {
  email: string;
  name: string;
  role: string;
}

/* ========================================
   ROLE REDIRECTION
======================================== */

const roleRedirects: Record<Role, string> = {
  STUDENT: "/student",
  STAFF: "/staff",
  ADMIN: "/admin",
};

/* ========================================
   SHARED STYLES
======================================== */

const inputClass =
  "w-full rounded-lg border py-3 pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-[var(--ct-muted)] focus-visible:ring-1 focus-visible:ring-[var(--ct-muted)]";

const inputStyle = {
  backgroundColor: "var(--ct-background)",
  borderColor: "var(--ct-border)",
  color: "var(--ct-text)",
};

const buttonClass =
  "flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";

const buttonStyle = {
  backgroundColor: "var(--ct-text)",
  color: "var(--ct-background)",
};

const labelClass =
  "mb-2 block text-sm font-medium";

const errorClass =
  "mt-2 text-xs text-red-500";

/* ========================================
   MAIN COMPONENT
======================================== */

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();

  const inviteToken = searchParams.get("token");

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [tokenLoading, setTokenLoading] =
    useState(!!inviteToken);

  const [tokenInfo, setTokenInfo] =
    useState<TokenInfo | null>(null);

  const [tokenError, setTokenError] =
    useState<string | null>(null);

  /* ========================================
     STUDENT REGISTRATION FORM
  ======================================== */

  const {
    register: registerStudent,
    handleSubmit: handleStudentSubmit,
    formState: { errors: studentErrors },
  } = useForm<StudentRegisterForm>();

  /* ========================================
     STAFF REGISTRATION FORM
  ======================================== */

  const {
    register: registerStaff,
    handleSubmit: handleStaffSubmit,
    formState: { errors: staffErrors },
    setValue: setStaffValue,
  } = useForm<StaffRegisterForm>();

  /* ========================================
     VALIDATE INVITATION TOKEN
  ======================================== */

  useEffect(() => {
    let active = true;

    setTokenInfo(null);
    setTokenError(null);

    if (!inviteToken) {
      setTokenLoading(false);
      return;
    }

    setTokenLoading(true);

    validateInviteToken(inviteToken)
      .then((info) => {
        if (!active) return;

        setTokenInfo(info);
        setStaffValue("name", info.name);
      })
      .catch((err: unknown) => {
        if (!active) return;

        const msg =
          (
            err as {
              response?: {
                data?: {
                  message?: string;
                };
              };
            }
          )?.response?.data?.message ||
          "This invite link is invalid or has expired. Contact your administrator.";

        setTokenError(msg);
      })
      .finally(() => {
        if (active) {
          setTokenLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [inviteToken, setStaffValue]);

  /* ========================================
     STUDENT REGISTRATION
  ======================================== */

  const onStudentSubmit = async ({
    name,
    email,
    password,
  }: StudentRegisterForm) => {
    setLoading(true);

    try {
      const { user, token } = await registerApi(
        name,
        email,
        password,
        "STUDENT"
      );

      login(user, token);

      toast.success("Account created!");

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
        )?.response?.data?.message ||
        "Registration failed";

      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  /* ========================================
     STAFF REGISTRATION
  ======================================== */

  const onStaffSubmit = async ({
    name,
    password,
  }: StaffRegisterForm) => {
    if (!inviteToken || !tokenInfo) return;

    setLoading(true);

    try {
      const { user, token } =
        await registerWithToken(
          inviteToken,
          name,
          password
        );

      login(user, token);

      toast.success(
        "Staff account created! Welcome aboard."
      );

      navigate(roleRedirects[user.role as Role]);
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
        )?.response?.data?.message ||
        "Registration failed";

      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  /* ========================================
     INVITATION LOADING SCREEN
  ======================================== */

  if (
    inviteToken &&
    (tokenLoading || (!tokenInfo && !tokenError))
  ) {
    return (
      <div
        className="flex min-h-screen items-center justify-center px-6 py-10"
        style={{
          backgroundColor: "var(--ct-background)",
          color: "var(--ct-text)",
        }}
      >
        <div className="w-full max-w-md space-y-6">

          <div className="flex justify-center">
            <Logo size="md" showSubtitle />
          </div>

          <section className="ct-surface p-8 text-center">

            <div
              className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: "var(--ct-active)",
                borderColor: "var(--ct-border)",
              }}
            >
              <Loader2
                size={26}
                strokeWidth={1.7}
                className="ct-muted animate-spin"
              />
            </div>

            <h1 className="text-xl font-semibold tracking-tight">
              Validating invitation
            </h1>

            <p className="ct-muted mt-3 text-sm leading-6">
              Please wait while we verify your
              invitation details.
            </p>

            <div
              className="ct-muted mt-6 rounded-lg border p-3 text-xs"
              style={{
                backgroundColor:
                  "var(--ct-background)",

                borderColor:
                  "var(--ct-border)",
              }}
            >
              This usually takes only a few seconds.
            </div>
          </section>
        </div>
      </div>
    );
  }

  /* ========================================
     INVALID INVITATION SCREEN
  ======================================== */

  if (inviteToken && tokenError) {
    return (
      <div
        className="flex min-h-screen items-center justify-center px-6 py-10"
        style={{
          backgroundColor: "var(--ct-background)",
          color: "var(--ct-text)",
        }}
      >
        <div className="w-full max-w-md space-y-6">

          <div className="flex justify-center">
            <Logo size="md" showSubtitle />
          </div>

          <section className="ct-surface p-8 text-center">

            <div
              className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-lg border"
              style={{
                backgroundColor:
                  "var(--ct-active)",

                borderColor:
                  "var(--ct-border)",

                color:
                  "var(--ct-danger)",
              }}
            >
              <AlertTriangle
                size={26}
                strokeWidth={1.7}
              />
            </div>

            <h1 className="text-xl font-semibold tracking-tight">
              Invalid invitation
            </h1>

            <p
              role="alert"
              className="mt-4 text-sm leading-6"
              style={{
                color: "var(--ct-danger)",
              }}
            >
              {tokenError}
            </p>

            <div
              className="mt-6 rounded-lg border p-4"
              style={{
                backgroundColor:
                  "var(--ct-background)",

                borderColor:
                  "var(--ct-border)",
              }}
            >
              <p className="ct-muted text-xs leading-5">
                Please contact your administrator
                for a new invitation link.
              </p>
            </div>

            <Link
              to="/login"
              className={`${buttonClass} mt-6`}
              style={buttonStyle}
            >
              Back to sign in
              <ArrowRight size={16} />
            </Link>
          </section>
        </div>
      </div>
    );
  }

  /* ========================================
     REGISTRATION MODE
  ======================================== */

  const isStaff = !!inviteToken && !!tokenInfo;

  const features = [
    {
      icon: ClipboardList,
      title: isStaff
        ? "Manage campus issues"
        : "Report campus issues",

      description: isStaff
        ? "Review and manage assigned requests."
        : "Submit and manage service requests.",
    },
    {
      icon: Sparkles,
      title: "AI-assisted support",
      description:
        "Intelligent issue classification.",
    },
    {
      icon: Activity,
      title: "Track resolution progress",
      description:
        "Stay informed about campus requests.",
    },
  ];

  /* ========================================
     MAIN REGISTRATION PAGE
  ======================================== */

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: "var(--ct-background)",
        color: "var(--ct-text)",
      }}
    >
      <div className="grid min-h-screen lg:grid-cols-2">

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
          <Logo size="md" showSubtitle />

          <div className="mx-auto w-full max-w-lg py-12">

            <p className="ct-muted mb-5 text-xs font-medium uppercase tracking-[0.18em]">
              {isStaff
                ? "Staff workspace"
                : "Campus service management"}
            </p>

            <h1 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
              {isStaff ? (
                <>
                  Welcome to
                  <br />
                  your campus
                  <br />
                  workspace.
                </>
              ) : (
                <>
                  Build a better
                  <br />
                  campus.
                  <br />
                  Together.
                </>
              )}
            </h1>

            <p className="ct-muted mt-5 max-w-md text-sm leading-7">
              {isStaff
                ? "Complete your invitation and start managing campus service requests."
                : "Join your digital campus workspace to report issues, collaborate with staff and improve your campus experience."}
            </p>

            {/* WORKSPACE FEATURES */}

            <section
              className="mt-9 rounded-lg border p-5"
              style={{
                backgroundColor:
                  "var(--ct-background)",

                borderColor:
                  "var(--ct-border)",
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
                    Your campus workspace
                  </h2>

                  <p className="ct-muted mt-1 text-xs">
                    Everything you need in one place.
                  </p>
                </div>

                <Activity
                  size={19}
                  strokeWidth={1.7}
                  className="ct-muted"
                />
              </div>

              <div className="space-y-5 pt-5">
                {features.map((feature) => {
                  const Icon = feature.icon;

                  return (
                    <div
                      key={feature.title}
                      className="flex items-center gap-3"
                    >
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md"
                        style={{
                          backgroundColor:
                            "var(--ct-active)",

                          color:
                            "var(--ct-muted)",
                        }}
                      >
                        <Icon
                          size={17}
                          strokeWidth={1.7}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium">
                          {feature.title}
                        </p>

                        <p className="ct-muted mt-1 text-xs leading-5">
                          {feature.description}
                        </p>
                      </div>

                      <CheckCircle2
                        size={15}
                        strokeWidth={1.7}
                        className="ct-muted shrink-0"
                      />
                    </div>
                  );
                })}
              </div>
            </section>

            {/* SECURITY INFORMATION */}

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3">

              <div className="ct-muted flex items-center gap-2 text-xs">
                <ShieldCheck size={15} />
                Secure access
              </div>

              <div className="ct-muted flex items-center gap-2 text-xs">
                <Lock size={15} />
                Role-based permissions
              </div>

            </div>
          </div>

          {/* BRAND FOOTER */}

          <footer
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
          </footer>
        </aside>

        {/* ========================================
            RIGHT REGISTRATION PANEL
        ======================================== */}

        <main className="flex min-w-0 flex-col px-6 py-8 sm:px-10 lg:px-14">

          {/* MOBILE LOGO */}

          <div className="mb-8 lg:hidden">
            <Logo size="md" showSubtitle />
          </div>

          {/* TOP LABEL */}

          <div className="hidden justify-end lg:flex">
            <span
              className="ct-muted inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs"
              style={{
                borderColor: "var(--ct-border)",
              }}
            >
              <ShieldCheck size={14} />

              {isStaff
                ? "Staff invitation"
                : "Registration"}
            </span>
          </div>

          {/* REGISTRATION CONTENT */}

          <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">

            <header className="mb-8">

              <div className="mb-6 hidden lg:block">
                <Logo size="lg" showText={false} />
              </div>

              <h2 className="text-3xl font-semibold tracking-tight">
                {isStaff
                  ? "Complete your invitation"
                  : "Create account"}
              </h2>

              <p className="ct-muted mt-2 text-sm leading-6">
                {isStaff
                  ? "Set up your invited CampusTrack account."
                  : "Join your CampusTrack student workspace."}
              </p>
            </header>

            {/* ========================================
                STAFF REGISTRATION FORM
            ======================================== */}

            {isStaff && tokenInfo ? (
              <form
                onSubmit={handleStaffSubmit(onStaffSubmit)}
                className="space-y-5"
              >

                {/* INVITATION INFORMATION */}

                <div
                  className="rounded-lg border p-4"
                  style={{
                    backgroundColor:
                      "var(--ct-surface)",

                    borderColor:
                      "var(--ct-border)",
                  }}
                >
                  <div className="flex items-center gap-2">

                    <CheckCircle2
                      size={17}
                      style={{
                        color: "var(--ct-success)",
                      }}
                    />

                    <p className="text-sm font-medium">
                      Invitation verified
                    </p>
                  </div>

                  <p className="ct-muted mt-2 text-xs leading-5">
                    Your account role and campus email
                    have been assigned by an administrator.
                  </p>

                  <div
                    className="mt-3 inline-flex rounded-md border px-2.5 py-1 text-xs font-medium capitalize"
                    style={{
                      backgroundColor:
                        "var(--ct-active)",

                      borderColor:
                        "var(--ct-border)",
                    }}
                  >
                    {tokenInfo.role.toLowerCase()} account
                  </div>
                </div>

                {/* LOCKED EMAIL */}

                <div>
                  <label className={labelClass}>
                    Campus email
                  </label>

                  <div
                    className="flex items-center gap-3 rounded-lg border px-3 py-3 text-sm"
                    style={{
                      backgroundColor:
                        "var(--ct-surface)",

                      borderColor:
                        "var(--ct-border)",
                    }}
                  >
                    <Mail
                      size={17}
                      className="ct-muted shrink-0"
                    />

                    <span className="ct-muted min-w-0 flex-1 break-all">
                      {tokenInfo.email}
                    </span>

                    <Lock
                      size={14}
                      className="ct-muted shrink-0"
                    />
                  </div>
                </div>

                {/* STAFF NAME */}

                <div>
                  <label
                    htmlFor="staff-name"
                    className={labelClass}
                  >
                    Full name
                  </label>

                  <div className="relative">

                    <UserRound
                      size={17}
                      className="ct-muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                    />

                    <input
                      id="staff-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      className={inputClass}
                      style={{
                        ...inputStyle,

                        borderColor: staffErrors.name
                          ? "var(--ct-danger)"
                          : "var(--ct-border)",
                      }}
                      {...registerStaff("name", {
                        required: "Name is required",
                      })}
                    />
                  </div>

                  {staffErrors.name && (
                    <p className={errorClass}>
                      {staffErrors.name.message}
                    </p>
                  )}
                </div>

                {/* STAFF PASSWORD */}

                <div>
                  <label
                    htmlFor="staff-password"
                    className={labelClass}
                  >
                    Password
                  </label>

                  <div className="relative">

                    <Lock
                      size={17}
                      className="ct-muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                    />

                    <input
                      id="staff-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Minimum 6 characters"
                      className={`${inputClass} !pr-11`}
                      style={{
                        ...inputStyle,

                        borderColor: staffErrors.password
                          ? "var(--ct-danger)"
                          : "var(--ct-border)",
                      }}
                      {...registerStaff("password", {
                        required: "Password is required",

                        minLength: {
                          value: 6,
                          message: "Minimum 6 characters",
                        },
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

                  {staffErrors.password && (
                    <p className={errorClass}>
                      {staffErrors.password.message}
                    </p>
                  )}
                </div>

                {/* STAFF SUBMIT */}

                <button
                  type="submit"
                  disabled={loading}
                  className={buttonClass}
                  style={buttonStyle}
                >
                  {loading ? (
                    <>
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />

                      Creating account...
                    </>
                  ) : (
                    <>
                      Complete registration
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            ) : (

              /* ========================================
                 STUDENT REGISTRATION FORM
              ======================================== */

              <form
                onSubmit={handleStudentSubmit(onStudentSubmit)}
                className="space-y-5"
              >

                {/* FULL NAME */}

                <div>
                  <label
                    htmlFor="student-name"
                    className={labelClass}
                  >
                    Full name
                  </label>

                  <div className="relative">

                    <UserRound
                      size={17}
                      strokeWidth={1.7}
                      className="ct-muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                    />

                    <input
                      id="student-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      className={inputClass}
                      style={{
                        ...inputStyle,

                        borderColor: studentErrors.name
                          ? "var(--ct-danger)"
                          : "var(--ct-border)",
                      }}
                      {...registerStudent("name", {
                        required: "Name is required",
                      })}
                    />
                  </div>

                  {studentErrors.name && (
                    <p className={errorClass}>
                      {studentErrors.name.message}
                    </p>
                  )}
                </div>

                {/* EMAIL ADDRESS */}

                <div>
                  <label
                    htmlFor="student-email"
                    className={labelClass}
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
                      id="student-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@campus.edu"
                      className={inputClass}
                      style={{
                        ...inputStyle,

                        borderColor: studentErrors.email
                          ? "var(--ct-danger)"
                          : "var(--ct-border)",
                      }}
                      {...registerStudent("email", {
                        required: "Email is required",
                      })}
                    />
                  </div>

                  {studentErrors.email && (
                    <p className={errorClass}>
                      {studentErrors.email.message}
                    </p>
                  )}
                </div>

                {/* PASSWORD */}

                <div>
                  <label
                    htmlFor="student-password"
                    className={labelClass}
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
                      id="student-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Minimum 6 characters"
                      className={`${inputClass} !pr-11`}
                      style={{
                        ...inputStyle,

                        borderColor: studentErrors.password
                          ? "var(--ct-danger)"
                          : "var(--ct-border)",
                      }}
                      {...registerStudent("password", {
                        required: "Password is required",

                        minLength: {
                          value: 6,
                          message: "Minimum 6 characters",
                        },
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

                  {studentErrors.password ? (
                    <p className={errorClass}>
                      {studentErrors.password.message}
                    </p>
                  ) : (
                    <p className="ct-muted mt-2 text-xs">
                      Use at least 6 characters.
                    </p>
                  )}
                </div>

                {/* ACCOUNT ROLE */}

                <div>
                  <label className={labelClass}>
                    Account type
                  </label>

                  <div
                    className="rounded-lg border p-4"
                    style={{
                      backgroundColor:
                        "var(--ct-surface)",

                      borderColor:
                        "var(--ct-border)",
                    }}
                  >
                    <div className="flex items-center gap-3">

                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border"
                        style={{
                          backgroundColor:
                            "var(--ct-active)",

                          borderColor:
                            "var(--ct-border)",
                        }}
                      >
                        <GraduationCap
                          size={19}
                          strokeWidth={1.7}
                          className="ct-muted"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">
                          Student account
                        </p>

                        <p className="ct-muted mt-1 text-xs">
                          Campus reporting workspace
                        </p>
                      </div>

                      <Lock
                        size={14}
                        className="ct-muted"
                      />
                    </div>

                    <p
                      className="ct-muted mt-3 border-t pt-3 text-xs leading-5"
                      style={{
                        borderColor: "var(--ct-border)",
                      }}
                    >
                      Staff accounts are created only
                      through administrator invitation links.
                    </p>
                  </div>
                </div>

                {/* CREATE ACCOUNT BUTTON */}

                <button
                  type="submit"
                  disabled={loading}
                  className={buttonClass}
                  style={buttonStyle}
                >
                  {loading ? (
                    <>
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />

                      Creating account...
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* ========================================
                LOGIN LINK
            ======================================== */}

            <p className="ct-muted mt-6 text-center text-sm">
              Already have an account?{" "}

              <Link
                to="/login"
                className="font-semibold underline-offset-4 hover:underline"
                style={{
                  color: "var(--ct-text)",
                }}
              >
                Sign in
              </Link>
            </p>
          </div>

          {/* ========================================
              FOOTER
          ======================================== */}

          <footer className="ct-muted flex items-center justify-center gap-2 py-3 text-xs">
            <ShieldCheck size={14} />
            Secure campus registration
          </footer>
        </main>
      </div>
    </div>
  );
}

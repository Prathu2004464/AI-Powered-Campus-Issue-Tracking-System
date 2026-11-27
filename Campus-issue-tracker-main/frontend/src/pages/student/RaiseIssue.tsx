
import {
  Sparkles,
  ShieldCheck,
  Camera,
  MapPin,
  CheckCircle2,
  Lightbulb,
  FileText,
  ArrowLeft,
  ArrowRight,
  Info,
} from "lucide-react";

import { Link } from "react-router-dom";

import DashboardLayout from "../../components/layout/DashboardLayout";
import RaiseIssueForm from "../../components/student/RaiseIssueForm";

export default function RaiseIssue() {
  const features = [
    "Automatic issue categorization",
    "Intelligent priority detection",
    "Duplicate issue identification",
    "Department recommendation",
  ];

  const tips = [
    {
      icon: FileText,
      title: "Be descriptive",
      description:
        "Explain the problem clearly and include relevant details.",
    },
    {
      icon: Camera,
      title: "Attach a photo",
      description:
        "Visual evidence helps identify and resolve issues faster.",
    },
    {
      icon: MapPin,
      title: "Choose the exact location",
      description:
        "Select the correct building, floor and room.",
    },
  ];

  return (
    <DashboardLayout>
      <div
        className="mx-auto max-w-7xl space-y-6"
        style={{ color: "var(--ct-text)" }}
      >
        {/* ========================================
            PAGE HEADER
        ======================================== */}

        <header>
          <Link
            to="/student"
            className="ct-muted mb-4 inline-flex items-center gap-2 text-xs font-medium transition-colors hover:!text-[var(--ct-text)]"
          >
            <ArrowLeft
              size={15}
              strokeWidth={1.8}
            />

            Back to overview
          </Link>

          <div className="ct-muted mb-2 flex items-center gap-2 text-xs">
            <span>Workspace</span>

            <span>/</span>

            <span style={{ color: "var(--ct-text)" }}>
              New issue
            </span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight">
            Report an issue
          </h1>

          <p className="ct-muted mt-1 text-sm">
            Submit a campus service request and track its resolution.
          </p>
        </header>

        {/* ========================================
            COMPACT AI INFORMATION BANNER
        ======================================== */}

        <section className="ct-surface flex flex-wrap items-center gap-4 p-4">

          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
            style={{
              backgroundColor: "var(--ct-active)",
              borderColor: "var(--ct-border)",
              color: "var(--ct-primary)",
            }}
          >
            <Sparkles
              size={20}
              strokeWidth={1.7}
            />
          </div>

          <div className="min-w-0 flex-1 basis-48">
            <h2 className="text-sm font-semibold">
              AI-assisted reporting
            </h2>

            <p className="ct-muted mt-1 text-xs leading-5">
              Automatically identify issue categories,
              priorities and departments using your
              description or image.
            </p>
          </div>

          <span
            className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium"
            style={{
              color: "var(--ct-primary)",
              borderColor: "var(--ct-border)",
              backgroundColor: "var(--ct-surface-hover)",
            }}
          >
            <Sparkles size={12} />

            AI enabled
          </span>
        </section>

        {/* ========================================
            MAIN REPORTING WORKSPACE
        ======================================== */}

        <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">

          {/* ========================================
              ISSUE FORM
          ======================================== */}

          <section className="ct-surface min-w-0 p-5 md:p-6">
            <RaiseIssueForm />
          </section>

          {/* ========================================
              GUIDANCE SIDEBAR
          ======================================== */}

          <aside className="min-w-0 space-y-4">

            {/* CAMPUS AI ASSISTANT */}

            <section className="ct-surface p-4">

              <div
                className="flex items-center gap-2.5 border-b pb-4"
                style={{
                  borderColor: "var(--ct-border)",
                }}
              >
                <Sparkles
                  size={18}
                  strokeWidth={1.7}
                  style={{
                    color: "var(--ct-primary)",
                  }}
                />

                <h2 className="text-sm font-semibold">
                  Campus AI assistant
                </h2>
              </div>

              <p className="ct-muted mt-4 text-xs leading-5">
                Intelligent assistance while you report
                your campus issue.
              </p>

              <div className="mt-4 space-y-3.5">
                {features.map((feature) => (
                  <div
                    key={feature}
                    className="flex items-start gap-2.5"
                  >
                    <CheckCircle2
                      size={15}
                      strokeWidth={1.8}
                      className="mt-0.5 shrink-0"
                      style={{
                        color: "var(--ct-success)",
                      }}
                    />

                    <span className="ct-muted text-xs leading-5">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>

              {/* AI REVIEW NOTE */}

              <div
                className="mt-5 flex items-start gap-2.5 rounded-lg border p-3"
                style={{
                  backgroundColor:
                    "var(--ct-surface-hover)",

                  borderColor:
                    "var(--ct-border)",
                }}
              >
                <Info
                  size={15}
                  strokeWidth={1.7}
                  className="ct-muted mt-0.5 shrink-0"
                />

                <p className="ct-muted text-xs leading-5">
                  AI suggestions are editable.
                  Always review them before submitting
                  your report.
                </p>
              </div>
            </section>

            {/* ========================================
                REPORTING TIPS
            ======================================== */}

            <section className="ct-surface p-4">

              <div
                className="flex items-center gap-2.5 border-b pb-4"
                style={{
                  borderColor: "var(--ct-border)",
                }}
              >
                <Lightbulb
                  size={18}
                  strokeWidth={1.7}
                  className="ct-muted"
                />

                <h2 className="text-sm font-semibold">
                  Reporting tips
                </h2>
              </div>

              <div className="mt-4 space-y-5">
                {tips.map((tip) => {
                  const Icon = tip.icon;

                  return (
                    <div
                      key={tip.title}
                      className="flex items-start gap-3"
                    >
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border"
                        style={{
                          backgroundColor:
                            "var(--ct-active)",

                          borderColor:
                            "var(--ct-border)",

                          color:
                            "var(--ct-muted)",
                        }}
                      >
                        <Icon
                          size={16}
                          strokeWidth={1.7}
                        />
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-xs font-medium">
                          {tip.title}
                        </h3>

                        <p className="ct-muted mt-1 text-xs leading-5">
                          {tip.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* ========================================
                TRACK REPORT
            ======================================== */}

            <section className="ct-surface p-4">

              <div className="flex items-center gap-2.5">
                <ShieldCheck
                  size={19}
                  strokeWidth={1.7}
                  style={{
                    color: "var(--ct-success)",
                  }}
                />

                <h2 className="text-sm font-semibold">
                  Track your report
                </h2>
              </div>

              <p className="ct-muted mt-3 text-xs leading-5">
                After submitting, visit My Issues to
                monitor your report and its resolution
                status.
              </p>

              <Link
                to="/my-issues"
                className="mt-4 inline-flex items-center gap-2 text-xs font-medium hover:underline"
                style={{
                  color: "var(--ct-primary)",
                }}
              >
                View my issues

                <ArrowRight size={14} />
              </Link>
            </section>
          </aside>
        </div>

        {/* ========================================
            PAGE FOOTER
        ======================================== */}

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

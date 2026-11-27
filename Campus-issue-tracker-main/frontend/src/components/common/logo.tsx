
import { GraduationCap } from "lucide-react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  showSubtitle?: boolean;
  className?: string;
}

const sizes = {
  sm: {
    container: "h-8 w-8",
    icon: 19,
    text: "text-sm",
  },
  md: {
    container: "h-10 w-10",
    icon: 23,
    text: "text-lg",
  },
  lg: {
    container: "h-12 w-12",
    icon: 28,
    text: "text-xl",
  },
};

export default function Logo({
  size = "md",
  showText = true,
  showSubtitle = false,
  className = "",
}: LogoProps) {
  const config = sizes[size];

  return (
    <div
      className={`inline-flex items-center gap-3 ${className}`}
      style={{ color: "var(--ct-text)" }}
    >
      {/* Monochrome logo icon */}

      <div
        className={`${config.container} flex shrink-0 items-center justify-center rounded-lg`}
        style={{
          backgroundColor: "var(--ct-text)",
          color: "var(--ct-background)",
        }}
      >
        <GraduationCap
          size={config.icon}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </div>

      {/* Brand name */}

      {showText && (
        <div className="min-w-0">
          <span
            className={`${config.text} block font-semibold tracking-tight`}
          >
            CampusTrack
          </span>

          {showSubtitle && (
            <span className="ct-muted mt-0.5 block text-xs">
              Campus Service Management
            </span>
          )}
        </div>
      )}
    </div>
  );
}

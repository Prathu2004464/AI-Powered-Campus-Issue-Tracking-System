import clsx from "clsx";

export type BadgeVariant =
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "secondary"
  | "info";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: "sm" | "md";
  className?: string;
}

const variants = {
  primary:
    "bg-blue-100 text-blue-700 border border-blue-200",

  success:
    "bg-green-100 text-green-700 border border-green-200",

  warning:
    "bg-yellow-100 text-yellow-700 border border-yellow-200",

  danger:
    "bg-red-100 text-red-700 border border-red-200",

  secondary:
    "bg-gray-100 text-gray-700 border border-gray-200",

  info:
    "bg-purple-100 text-purple-700 border border-purple-200",
};

const sizes = {
  sm: "px-2 py-1 text-xs",
  md: "px-3 py-1.5 text-sm",
};

export default function Badge({
  children,
  variant = "primary",
  size = "md",
  className,
}: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center justify-center rounded-full font-semibold",
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
    </span>
  );
}

export function RoleBadge({
  role,
}: {
  role: "ADMIN" | "STAFF" | "STUDENT";
})

{
  const variant =
    role === "ADMIN"
      ? "danger"
      : role === "STAFF"
      ? "warning"
      : "primary";

  return (
    <Badge variant={variant}>
      {role}
    </Badge>

    
  );
}

export function PriorityBadge({
  priority,
}: {
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
}) {
  const variant =
    priority === "LOW"
      ? "success"
      : priority === "MEDIUM"
      ? "warning"
      : priority === "HIGH"
      ? "danger"
      : "info";

  return (
    <Badge variant={variant}>
      {priority}
    </Badge>
  );
}

export function StatusBadge({
  status,
}: {
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "REJECTED";
}) {
  const variant =
    status === "OPEN"
      ? "warning"
      : status === "IN_PROGRESS"
      ? "primary"
      : status === "RESOLVED"
      ? "success"
      : "danger";

  const label =
    status === "OPEN"
      ? "Open"
      : status === "IN_PROGRESS"
      ? "In Progress"
      : status === "RESOLVED"
      ? "Resolved"
      : "Rejected";

  return <Badge variant={variant}>{label}</Badge>;
}
import clsx from "clsx";
import {
  Clock3,
  LoaderCircle,
  CheckCircle2,
  XCircle,
} from "lucide-react";

export type Status =
  | "OPEN"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "REJECTED";

interface StatusChipProps {
  status: Status;
  className?: string;
}

const statusStyles = {
  OPEN: {
    label: "Pending",
    icon: Clock3,
    className:
      "bg-yellow-100 text-yellow-700 border-yellow-200",
  },

  IN_PROGRESS: {
    label: "In Progress",
    icon: LoaderCircle,
    className:
      "bg-blue-100 text-blue-700 border-blue-200",
  },

  RESOLVED: {
    label: "Resolved",
    icon: CheckCircle2,
    className:
      "bg-green-100 text-green-700 border-green-200",
  },

  REJECTED: {
    label: "Rejected",
    icon: XCircle,
    className:
      "bg-red-100 text-red-700 border-red-200",
  },
};

export default function StatusChip({
  status,
  className,
}: StatusChipProps) {
  const config = statusStyles[status];

  const Icon = config.icon;

  return (
    <span
      className={clsx(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-semibold",
        config.className,
        className
      )}
    >
      <Icon size={16} />

      {config.label}
    </span>
  );
}
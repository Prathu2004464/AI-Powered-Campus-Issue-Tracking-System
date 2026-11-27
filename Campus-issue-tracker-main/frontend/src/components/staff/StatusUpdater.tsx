import { useState } from "react";
import toast from "react-hot-toast";
import {
  Play,
  CheckCircle2,
  Loader2,
} from "lucide-react";

import { updateStatus } from "../../api/issueApi";
import { IssueStatus } from "../../types/issue";

import Button from "../common/Button";

interface Props {
  issueId: string;
  currentStatus: IssueStatus;
  onUpdate: () => void;
}

const nextStatus: Partial<Record<IssueStatus, IssueStatus>> = {
  OPEN: "IN_PROGRESS",
  IN_PROGRESS: "RESOLVED",
};

const labels: Partial<Record<IssueStatus, string>> = {
  OPEN: "Start Working",
  IN_PROGRESS: "Mark Resolved",
};

export default function StatusUpdater({
  issueId,
  currentStatus,
  onUpdate,
}: Props) {
  const [loading, setLoading] = useState(false);

  const next = nextStatus[currentStatus];

  if (!next) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700 border border-green-200">
        <CheckCircle2 size={18} />
        Completed
      </div>
    );
  }

  const handleUpdate = async () => {
    setLoading(true);

    try {
      await updateStatus(issueId, next);

      toast.success(
        `Status updated to ${next.replace("_", " ")}`
      );

      onUpdate();
    } catch {
      toast.error("Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handleUpdate}
      loading={loading}
      size="md"
      variant={
        next === "RESOLVED"
          ? "secondary"
          : "primary"
      }
      className="
        rounded-xl
        shadow-md
        hover:shadow-lg
        transition-all
        duration-300
      "
    >
      {loading ? (
        <>
          <Loader2
            size={18}
            className="animate-spin"
          />
          Updating...
        </>
      ) : (
        <>
          {next === "IN_PROGRESS" ? (
            <Play size={18} />
          ) : (
            <CheckCircle2 size={18} />
          )}

          {labels[currentStatus]}
        </>
      )}
    </Button>
  );
}
import { useState } from "react";
import { Issue } from "../../types/issue";

import Card from "../common/Card";
import StatusChip from "../common/StatusChip";
import { PriorityBadge } from "../common/Badge";
import StatusUpdater from "./StatusUpdater";

import { formatDate, truncate } from "../../utils/formatters";

import {
  MapPin,
  CalendarDays,
  User,
  ImageIcon,
} from "lucide-react";

interface Props {
  issue: Issue;
  onUpdate: () => void;
}

export default function AssignedIssueCard({
  issue,
  onUpdate,
}: Props) {
  const [imageExpanded, setImageExpanded] = useState(false);

  const location = `${issue.room.floor.building.name} • Floor ${issue.room.floor.number} • Room ${issue.room.number}`;

  return (
    <Card className="overflow-hidden border border-gray-200 hover:shadow-2xl transition-all duration-300">

      {/* ================= IMAGE ================= */}

      {issue.imageUrl && (
        <div className="relative group">

          <img
            src={issue.imageUrl}
            alt={issue.title}
            onClick={() => setImageExpanded(!imageExpanded)}
            className={`
              w-full
              object-cover
              cursor-pointer
              transition-all
              duration-500
              group-hover:scale-[1.02]
              ${
                imageExpanded
                  ? "max-h-[420px]"
                  : "max-h-52"
              }
            `}
          />

          <div className="absolute top-4 right-4">

            <div className="flex items-center gap-2 rounded-full bg-black/60 px-3 py-1 text-xs text-white backdrop-blur">

              <ImageIcon size={14} />

              {imageExpanded
                ? "Collapse"
                : "Expand"}

            </div>

          </div>

        </div>
      )}

      {/* ================= CONTENT ================= */}

      <div className="p-6">

        {/* Header */}

        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">

          <div className="flex-1">

            <h2 className="text-2xl font-bold text-gray-800">

              {issue.title}

            </h2>

            <div className="flex items-center gap-2 mt-2 text-gray-500 text-sm">

              <User size={16} />

              Raised by

              <span className="font-medium text-gray-700">

                {issue.raisedBy.name}

              </span>

            </div>

          </div>

          <div className="flex flex-wrap gap-2">

            <StatusChip status={issue.status} />

            <PriorityBadge priority={issue.priority} />

          </div>

        </div>

        {/* Description */}

        <div className="mt-6">

          <p className="text-gray-600 leading-7">

            {truncate(issue.description, 160)}

          </p>

        </div>

        {/* Divider */}

        <div className="border-t border-gray-100 my-6" />

        {/* Information */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div className="flex gap-3">

            <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center">

              <MapPin
                size={18}
                className="text-blue-600"
              />

            </div>

            <div>

              <p className="text-xs uppercase tracking-wide text-gray-400">

                Location

              </p>

              <p className="font-medium text-gray-700">

                {location}

              </p>

            </div>

          </div>

          <div className="flex gap-3">

            <div className="h-10 w-10 rounded-xl bg-green-100 flex items-center justify-center">

              <CalendarDays
                size={18}
                className="text-green-600"
              />

            </div>

            <div>

              <p className="text-xs uppercase tracking-wide text-gray-400">

                Reported On

              </p>

              <p className="font-medium text-gray-700">

                {formatDate(issue.createdAt)}

              </p>

            </div>

          </div>

        </div>

        {/* Divider */}

        <div className="border-t border-gray-100 my-6" />

        {/* Footer */}

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

          <div>

            <p className="text-sm text-gray-500">

              Update the current progress of this issue.

            </p>

          </div>

          <StatusUpdater
            issueId={issue.id}
            currentStatus={issue.status}
            onUpdate={onUpdate}
          />

        </div>

      </div>

    </Card>
  );
}
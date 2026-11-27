import { ReactNode } from "react";
import clsx from "clsx";
import { TrendingUp } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: ReactNode;
  color?: "blue" | "green" | "yellow" | "red" | "purple";
  change?: string;
  className?: string;
}

const colors = {
  blue: {
    bg: "bg-blue-50",
    icon: "bg-blue-600 text-white",
    text: "text-blue-600",
  },
  green: {
    bg: "bg-green-50",
    icon: "bg-green-600 text-white",
    text: "text-green-600",
  },
  yellow: {
    bg: "bg-yellow-50",
    icon: "bg-yellow-500 text-white",
    text: "text-yellow-600",
  },
  red: {
    bg: "bg-red-50",
    icon: "bg-red-600 text-white",
    text: "text-red-600",
  },
  purple: {
    bg: "bg-purple-50",
    icon: "bg-purple-600 text-white",
    text: "text-purple-600",
  },
};

export default function StatCard({
  title,
  value,
  icon,
  color = "blue",
  change,
  className,
}: StatCardProps) {
  return (
    <div
      className={clsx(
        "rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl",
        className
      )}
    >
      <div className="flex items-center justify-between">

        <div>

          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <h2 className="mt-2 text-4xl font-bold text-gray-800">
            {value}
          </h2>

          {change && (
            <div className="mt-3 flex items-center gap-2">

              <TrendingUp className="h-4 w-4 text-green-500" />

              <span className="text-sm font-medium text-green-600">
                {change}
              </span>

            </div>
          )}

        </div>

        <div
          className={clsx(
            "flex h-16 w-16 items-center justify-center rounded-2xl shadow-lg",
            colors[color].icon
          )}
        >
          {icon}
        </div>

      </div>
    </div>
  );
}
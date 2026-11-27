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
    icon: "bg-blue-600 text-white",
  },
  green: {
    icon: "bg-green-600 text-white",
  },
  yellow: {
    icon: "bg-yellow-500 text-white",
  },
  red: {
    icon: "bg-red-600 text-white",
  },
  purple: {
    icon: "bg-purple-600 text-white",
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
        "rounded-3xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-900 p-6 shadow-sm hover:shadow-xl transition-all duration-300",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {title}
          </p>

          <h2 className="mt-2 text-4xl font-bold text-gray-800 dark:text-white">
            {value}
          </h2>

          {change && (
            <div className="mt-3 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-500" />

              <span className="text-sm font-medium text-green-600 dark:text-green-400">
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
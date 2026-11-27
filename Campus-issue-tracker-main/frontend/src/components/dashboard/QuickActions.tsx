import { ReactNode } from "react";

interface QuickAction {
  title: string;
  icon: ReactNode;
  onClick: () => void;
}

interface QuickActionsProps {
  actions: QuickAction[];
}

export default function QuickActions({
  actions,
}: QuickActionsProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {actions.map((action) => (
        <button
          key={action.title}
          onClick={action.onClick}
          className="rounded-3xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-900 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
        >
          <div className="mb-4 inline-flex rounded-2xl bg-blue-100 dark:bg-blue-900/40 p-4 text-blue-600 dark:text-blue-400">
            {action.icon}
          </div>

          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
            {action.title}
          </h3>
        </button>
      ))}
    </div>
  );
}
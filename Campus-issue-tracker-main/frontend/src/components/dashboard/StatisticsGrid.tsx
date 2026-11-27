import { ReactNode } from "react";

interface StatisticsGridProps {
  children: ReactNode;
}

export default function StatisticsGrid({
  children,
}: StatisticsGridProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      {children}
    </div>
  );
}
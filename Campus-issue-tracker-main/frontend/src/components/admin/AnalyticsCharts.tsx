
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  LabelList,
} from "recharts";

import {
  ChartColumn,
  ChartPie,
  Building2,
  Layers3,
} from "lucide-react";

import type { IssueStats } from "../../types/issue";

/* ========================================
   TYPES
======================================== */

interface Props {
  stats: IssueStats;
}

/* ========================================
   CHART COLORS
======================================== */

const STATUS_PALETTE: Record<string, string> = {
  OPEN: "#60a5fa",
  IN_PROGRESS: "#eab308",
  RESOLVED: "#22c55e",
};

const CATEGORY_PALETTE = [
  "#a1a1aa",
  "#52525b",
  "#d4d4d8",
  "#71717a",
  "#3f3f46",
  "#e4e4e7",
  "#64748b",
  "#94a3b8",
];

/* ========================================
   SHARED STYLES
======================================== */

const cardClass =
  "min-w-0 rounded-lg border border-[var(--ct-border)] bg-[var(--ct-surface)]";

const axisStyle = {
  fontSize: 11,
  fill: "var(--ct-muted)",
};

const tooltipStyle = {
  backgroundColor: "var(--ct-surface)",
  border: "1px solid var(--ct-border)",
  borderRadius: "8px",
  color: "var(--ct-text)",
  fontSize: "12px",
  boxShadow: "none",
};

const tooltipLabelStyle = {
  color: "var(--ct-text)",
  fontWeight: 500,
  marginBottom: "5px",
};

const tooltipItemStyle = {
  color: "var(--ct-text)",
};

/* ========================================
   FORMAT LABELS
======================================== */

function formatLabel(value: string) {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

/* ========================================
   MAIN COMPONENT
======================================== */

export default function AnalyticsCharts({
  stats,
}: Props) {

  /* ========================================
     STATUS DATA
  ======================================== */

  const standardStatuses = [
    "OPEN",
    "IN_PROGRESS",
    "RESOLVED",
  ];

  const statusNames = Array.from(
    new Set([
      ...standardStatuses,
      ...stats.statusData.map((item) => item.name),
    ])
  );

  const statusData = statusNames.map((name) => ({
    name,
    label: formatLabel(name),
    count:
      stats.statusData.find(
        (item) => item.name === name
      )?.count ?? 0,
  }));

  const totalIssues = statusData.reduce(
    (sum, item) => sum + item.count,
    0
  );

  /* ========================================
     CATEGORY DATA
  ======================================== */

  const categoryData = [...stats.categoryData]
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .map((item, index) => ({
      ...item,
      label: formatLabel(item.name),
      color:
        CATEGORY_PALETTE[
          index % CATEGORY_PALETTE.length
        ],
    }));

  const categoryTotal = categoryData.reduce(
    (sum, item) => sum + item.count,
    0
  );

  /* ========================================
     BUILDING DATA
  ======================================== */

  const buildingData = [...stats.buildingData]
    .sort((a, b) => b.count - a.count);

  const buildingTotal = buildingData.reduce(
    (sum, item) => sum + item.count,
    0
  );

  /* ========================================
     PAGE INTERFACE
  ======================================== */

  return (
    <div className="grid grid-cols-1 gap-4 text-[var(--ct-text)] xl:grid-cols-2">

      {/* ========================================
          ISSUES BY STATUS
      ======================================== */}

      <section className={cardClass}>

        {/* HEADER */}

        <div className="flex items-start gap-3 border-b border-[var(--ct-border)] p-5">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--ct-active)] text-[var(--ct-muted)]">

            <ChartColumn
              size={18}
              strokeWidth={1.7}
            />

          </div>

          <div>

            <h3 className="text-sm font-semibold">
              Issues by status
            </h3>

            <p className="mt-1 text-xs text-[var(--ct-muted)]">
              Current issue distribution
            </p>

          </div>
        </div>

        {/* STATUS CHART */}

        <div className="min-w-0 px-3 pb-3 pt-6">

          <ResponsiveContainer
            width="100%"
            height={240}
          >

            <BarChart
              data={statusData}
              barSize={36}
              margin={{
                top: 20,
                right: 12,
                left: -15,
                bottom: 5,
              }}
            >

              <CartesianGrid
                vertical={false}
                stroke="var(--ct-border)"
                strokeDasharray="4 4"
              />

              <XAxis
                dataKey="label"
                tick={axisStyle}
                axisLine={false}
                tickLine={false}
                tickMargin={12}
                interval={0}
              />

              <YAxis
                tick={axisStyle}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                tickMargin={8}
                domain={[0, "auto"]}
              />

              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={tooltipLabelStyle}
                itemStyle={tooltipItemStyle}
                cursor={{
                  fill: "var(--ct-active)",
                  opacity: 0.5,
                }}
              />

              <Bar
                dataKey="count"
                name="Issues"
                radius={[4, 4, 0, 0]}
                maxBarSize={45}
              >

                {statusData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={
                      STATUS_PALETTE[entry.name] ||
                      "#71717a"
                    }
                  />
                ))}

                <LabelList
                  dataKey="count"
                  position="top"
                  fill="var(--ct-muted)"
                  fontSize={11}
                />

              </Bar>

            </BarChart>

          </ResponsiveContainer>

        </div>

        {/* STATUS LEGEND */}

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[var(--ct-border)] px-5 py-4">

          {statusData.map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-2 text-xs"
            >

              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor:
                    STATUS_PALETTE[item.name] ||
                    "#71717a",
                }}
              />

              <span className="text-[var(--ct-muted)]">
                {item.label}
              </span>

              <span className="font-medium tabular-nums">
                {item.count}
              </span>

            </div>
          ))}

        </div>

      </section>

      {/* ========================================
          ISSUES BY CATEGORY
      ======================================== */}

      <section className={cardClass}>

        {/* HEADER */}

        <div className="flex items-start gap-3 border-b border-[var(--ct-border)] p-5">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--ct-active)] text-[var(--ct-muted)]">

            <ChartPie
              size={18}
              strokeWidth={1.7}
            />

          </div>

          <div>

            <h3 className="text-sm font-semibold">
              Issues by category
            </h3>

            <p className="mt-1 text-xs text-[var(--ct-muted)]">
              Distribution across maintenance categories
            </p>

          </div>
        </div>

        {/* CATEGORY CONTENT */}

        {categoryTotal === 0 ? (

          <div className="flex min-h-[280px] flex-col items-center justify-center p-6 text-center">

            <Layers3
              size={30}
              strokeWidth={1.5}
              className="mb-3 text-[var(--ct-muted)]"
            />

            <p className="text-sm font-medium">
              No category data
            </p>

            <p className="mt-2 text-xs text-[var(--ct-muted)]">
              Reported categories will appear here.
            </p>

          </div>

        ) : (

          <>

            {/* DOUGHNUT CHART */}

            <div className="relative mx-auto h-[240px] w-full">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <PieChart>

                  <Pie
                    data={categoryData}
                    dataKey="count"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={88}
                    paddingAngle={
                      categoryData.length > 1 ? 3 : 0
                    }
                    stroke="none"
                    startAngle={90}
                    endAngle={-270}
                  >

                    {categoryData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.color}
                      />
                    ))}

                  </Pie>

                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelStyle={tooltipLabelStyle}
                    itemStyle={tooltipItemStyle}
                  />

                </PieChart>

              </ResponsiveContainer>

              {/* CENTER LABEL */}

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

                <span className="text-3xl font-semibold tracking-tight tabular-nums">

                  {categoryTotal}

                </span>

                <span className="mt-1 text-[11px] text-[var(--ct-muted)]">
                  Total issues
                </span>

              </div>

            </div>

            {/* CATEGORY LEGEND */}

            <div className="max-h-[200px] divide-y divide-[var(--ct-border)] overflow-y-auto border-t border-[var(--ct-border)] px-5">

              {categoryData.map((category) => {

                const percentage =
                  (category.count / categoryTotal) *
                  100;

                return (
                  <div
                    key={category.name}
                    className="flex items-center justify-between gap-3 py-3"
                  >

                    <div className="flex min-w-0 items-center gap-2.5">

                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-sm"
                        style={{
                          backgroundColor:
                            category.color,
                        }}
                      />

                      <span className="truncate text-xs font-medium">
                        {category.label}
                      </span>

                    </div>

                    <div className="flex shrink-0 items-center gap-3">

                      <span className="text-xs font-medium tabular-nums">
                        {category.count}
                      </span>

                      <span className="w-10 text-right text-xs tabular-nums text-[var(--ct-muted)]">
                        {percentage.toFixed(0)}%
                      </span>

                    </div>

                  </div>
                );
              })}

            </div>

          </>
        )}

      </section>

      {/* ========================================
          ISSUES BY BUILDING
      ======================================== */}

      <section className={`${cardClass} xl:col-span-2`}>

        {/* HEADER */}

        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--ct-border)] p-5">

          <div className="flex items-start gap-3">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--ct-active)] text-[var(--ct-muted)]">

              <Building2
                size={18}
                strokeWidth={1.7}
              />

            </div>

            <div>

              <h3 className="text-sm font-semibold">
                Issues by building
              </h3>

              <p className="mt-1 text-xs text-[var(--ct-muted)]">
                Reported issues across campus buildings
              </p>

            </div>

          </div>

          <div className="rounded-md border border-[var(--ct-border)] px-3 py-1.5 text-xs text-[var(--ct-muted)]">

            {buildingData.length} buildings

          </div>

        </div>

        {/* BUILDING DISTRIBUTION */}

        <div className="space-y-6 p-5 md:p-6">

          {buildingData.length === 0 ? (

            <div className="flex min-h-[150px] flex-col items-center justify-center text-center">

              <Building2
                size={30}
                strokeWidth={1.5}
                className="mb-3 text-[var(--ct-muted)]"
              />

              <p className="text-sm font-medium">
                No building data
              </p>

              <p className="mt-2 text-xs text-[var(--ct-muted)]">
                Building statistics will appear here.
              </p>

            </div>

          ) : (

            buildingData.map((building) => {

              const percentage =
                buildingTotal > 0
                  ? (building.count / buildingTotal) *
                    100
                  : 0;

              return (
                <div key={building.name}>

                  {/* BUILDING INFORMATION */}

                  <div className="mb-3 flex items-center justify-between gap-3">

                    <div className="flex min-w-0 items-center gap-2">

                      <Building2
                        size={15}
                        className="shrink-0 text-[var(--ct-muted)]"
                      />

                      <span className="truncate text-sm font-medium">
                        {building.name}
                      </span>

                    </div>

                    <span className="shrink-0 text-xs font-medium tabular-nums">

                      {building.count}{" "}

                      {building.count === 1
                        ? "issue"
                        : "issues"}

                    </span>

                  </div>

                  {/* HORIZONTAL BAR */}

                  <div className="h-3 overflow-hidden rounded-sm bg-[var(--ct-active)]">

                    <div
                      className="h-full rounded-sm bg-zinc-500 transition-all duration-500 dark:bg-zinc-400"
                      style={{
                        width: `${percentage}%`,
                      }}
                    />

                  </div>

                  {/* PERCENTAGE */}

                  <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--ct-muted)]">

                    <span>
                      Share of building reports
                    </span>

                    <span className="tabular-nums">

                      {percentage.toFixed(1)}%

                    </span>

                  </div>

                </div>
              );
            })

          )}

        </div>

        {/* FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ct-border)] px-5 py-4 text-xs text-[var(--ct-muted)]">

          <span>
            Campus-wide issue distribution
          </span>

          <span className="tabular-nums">
            {totalIssues} total reported issues
          </span>

        </div>

      </section>

    </div>
  );
}

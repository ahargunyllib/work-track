import { AnalyticsHeader } from "@/features/analytics/components/analytics-header";
import { AnalyticsStats } from "@/features/analytics/components/analytics-stats";
import { AttendanceTrendChart } from "@/features/analytics/components/attendance-trend-chart";
import { CheckinTimesChart } from "@/features/analytics/components/checkin-times-chart";
import { MonthlyComparisonChart } from "@/features/analytics/components/monthly-comparison-chart";
import { PunctualityChart } from "@/features/analytics/components/punctuality-chart";
import { useTRPC } from "@/shared/lib/trpc";
import { authMiddleware } from "@/shared/middlewares/auth";
import { Chart01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../../shared/components/ui/empty";

export const Route = createFileRoute("/dashboard/analytics/")({
  component: RouteComponent,
  server: {
    middleware: [authMiddleware],
  },
});

function RouteComponent() {
  const trpc = useTRPC();
  const [months, setMonths] = useState(6);

  const { data: analytics, isLoading } = useQuery(
    trpc.attendance.getMyAnalytics.queryOptions({ months })
  );

  console.log("Analytics data:", analytics);

  return (
    <div className="space-y-6 p-6">
      <AnalyticsHeader months={months} onMonthsChange={setMonths} />

      {isLoading && (
        <p className="text-muted-foreground text-sm">Loading analytics...</p>
      )}

      {!(analytics || isLoading) && (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <HugeiconsIcon icon={Chart01Icon} />
            </EmptyMedia>
            <EmptyTitle>No Analytics Data</EmptyTitle>
            <EmptyDescription>
              There is no analytics data available for the selected period.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {analytics && (
        <>
          <AnalyticsStats summary={analytics.currentMonthSummary} />

          <div className="mb-6 grid gap-6 lg:grid-cols-2">
            <AttendanceTrendChart data={analytics.monthlyTrend} />
            <PunctualityChart data={analytics.punctuality} />
          </div>

          <div className="mb-6 grid gap-6 lg:grid-cols-2">
            <CheckinTimesChart data={analytics.avgCheckInByDay} />
            <MonthlyComparisonChart data={analytics.monthlyTrend} />
          </div>
        </>
      )}
    </div>
  );
}

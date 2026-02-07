import { AnalyticsHeader } from "@/features/analytics/components/analytics-header";
import { AnalyticsStats } from "@/features/analytics/components/analytics-stats";
import { AttendanceTrendChart } from "@/features/analytics/components/attendance-trend-chart";
import { CheckinTimesChart } from "@/features/analytics/components/checkin-times-chart";
import { MonthlyComparisonChart } from "@/features/analytics/components/monthly-comparison-chart";
import { PunctualityChart } from "@/features/analytics/components/punctuality-chart";
import { authMiddleware } from "@/shared/middlewares/auth";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard/analytics/")({
  component: RouteComponent,
  server: {
    middleware: [authMiddleware],
  },
});

function RouteComponent() {
  return (
    <div className="space-y-6 p-6">
      <AnalyticsHeader />

      <AnalyticsStats />

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <AttendanceTrendChart />
        <PunctualityChart />
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <CheckinTimesChart />
        <MonthlyComparisonChart />
      </div>
    </div>
  );
}

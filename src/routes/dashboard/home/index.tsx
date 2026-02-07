import { AttenanceWidget } from "@/features/dashboard/components/attendance-widget";
import { MonthSummary } from "@/features/dashboard/components/month-summary";
import { QuickStats } from "@/features/dashboard/components/quick-stats";
import RecentActivity from "@/features/dashboard/components/recent-activity";
import { BreakdownSection } from "@/features/reports/components/breakdown-section";
import { DailyLog } from "@/features/reports/components/daily-log";
import { Filters } from "@/features/reports/components/filters";
import { SummaryCards } from "@/features/reports/components/summary-cards";
import { authClient } from "@/shared/lib/auth/client";
import { authMiddleware } from "@/shared/middlewares/auth";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard/home/")({
  component: RouteComponent,
  server: {
    middleware: [authMiddleware],
  },
});

function RouteComponent() {
  const { data, isPending } = authClient.useSession();

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="font-bold text-3xl">
          Hi!, {!isPending && data?.user?.name}
        </h1>
        <p className="text-muted-foreground">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {!isPending && data?.user.role === "employee" && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AttenanceWidget />
          <MonthSummary />
          <QuickStats />
          <RecentActivity />
        </div>
      )}

      {!isPending && data?.user.role === "manager" && (
        <>
          <Filters />
          <SummaryCards />
          <BreakdownSection />
          <DailyLog />
        </>
      )}
    </div>
  );
}

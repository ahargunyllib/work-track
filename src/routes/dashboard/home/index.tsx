import { AttenanceWidget } from "@/features/dashboard/components/attendance-widget";
import { MonthSummary } from "@/features/dashboard/components/month-summary";
import { QuickStats } from "@/features/dashboard/components/quick-stats";
import RecentActivity from "@/features/dashboard/components/recent-activity";
import { BreakdownSection } from "@/features/reports/components/breakdown-section";
import { DailyLog } from "@/features/reports/components/daily-log";
import { Filters } from "@/features/reports/components/filters";
import { SummaryCards } from "@/features/reports/components/summary-cards";
import { authClient } from "@/shared/lib/auth/client";
import { useTRPC } from "@/shared/lib/trpc";
import { authMiddleware } from "@/shared/middlewares/auth";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

export const Route = createFileRoute("/dashboard/home/")({
  component: RouteComponent,
  server: {
    middleware: [authMiddleware],
  },
});

function ManagerReport() {
  const trpc = useTRPC();
  const now = new Date();
  const defaultMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const [selectedMonth, setSelectedMonth] = useState(defaultMonth);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");

  const { data: report, isLoading } = useQuery({
    ...trpc.attendance.getMonthlyReport.queryOptions({
      employeeProfileId: selectedEmployeeId,
      month: selectedMonth,
    }),
    enabled: !!selectedEmployeeId,
  });

  const leaveDays =
    report?.dailyLog.filter((e) => e.type === "leave" || e.type === "holiday")
      .length ?? 0;

  return (
    <>
      <Filters
        onEmployeeChange={setSelectedEmployeeId}
        onMonthChange={setSelectedMonth}
        selectedEmployeeId={selectedEmployeeId}
        selectedMonth={selectedMonth}
      />

      {!selectedEmployeeId && (
        <p className="text-muted-foreground text-sm">
          Select an employee to view their report.
        </p>
      )}

      {selectedEmployeeId && isLoading && (
        <p className="text-muted-foreground text-sm">Loading report...</p>
      )}

      {report && (
        <>
          <SummaryCards
            attendanceScore={report.summary.attendanceScore}
            lateDays={report.summary.lateDays}
            presentDays={report.summary.presentDays}
            totalLatePenalty={report.summary.totalLatePenalty}
            workingDays={report.summary.workingDays}
          />
          <BreakdownSection
            absentDays={report.summary.absentDays}
            lateDays={report.summary.lateDays}
            leaveDays={leaveDays}
            onTimeDays={report.summary.onTimeDays}
            totalLateMinutes={report.summary.totalLateMinutes}
            totalLatePenalty={report.summary.totalLatePenalty}
            workingDays={report.summary.workingDays}
          />
          <DailyLog entries={report.dailyLog} />
        </>
      )}
    </>
  );
}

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

      {!isPending && data?.user.role === "manager" && <ManagerReport />}
    </div>
  );
}

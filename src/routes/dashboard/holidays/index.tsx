import LeaveRequestCard from "@/features/holidays/components/leave-request-card";
import { MyLeaveCard } from "@/features/holidays/components/my-leave-card";
import { PublicHolidayCard } from "@/features/holidays/components/public-holiday-card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
import { authMiddleware } from "@/shared/middlewares/auth";
import { createFileRoute } from "@tanstack/react-router";
import { authClient } from "@/shared/lib/auth/client";

export const Route = createFileRoute("/dashboard/holidays/")({
  component: RouteComponent,
  server: {
    middleware: [authMiddleware],
  },
});

function RouteComponent() {
  const { data } = authClient.useSession();

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="font-bold text-3xl">Holidays & Leave</h1>
        <p className="text-muted-foreground">
          Manage company holidays and employee leave requests
        </p>
      </div>

      <Tabs className="space-y-6" defaultValue="holidays">
        <TabsList>
          <TabsTrigger value="holidays">Public Holidays</TabsTrigger>
          {data?.user?.role === "manager" && (
            <TabsTrigger value="leave-requests">Leave Requests</TabsTrigger>
          )}
          {data?.user?.role === "employee" && (
            <TabsTrigger value="my-leave">My Leave</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="holidays">
          <PublicHolidayCard />
        </TabsContent>

        {data?.user?.role === "manager" && (
          <TabsContent value="leave-requests">
            <LeaveRequestCard />
          </TabsContent>
        )}

        {data?.user?.role === "employee" && (
          <TabsContent value="my-leave">
            <MyLeaveCard />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}

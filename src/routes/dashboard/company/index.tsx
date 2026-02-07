import { GeneralSettingsTab } from "@/features/company/components/general-settings-tab";
import { PoliciesTab } from "@/features/company/components/policies-tab";
import { WorkScheduleTab } from "@/features/company/components/work-schedule-tab";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
import { authMiddleware } from "@/shared/middlewares/auth";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard/company/")({
  component: RouteComponent,
  server: {
    middleware: [authMiddleware],
  },
});

function RouteComponent() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="font-bold text-3xl">Company Settings</h1>
        <p className="text-muted-foreground">
          Manage your company configuration and policies
        </p>
      </div>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="work-schedule">Work Schedule</TabsTrigger>
          <TabsTrigger value="policies">Policies</TabsTrigger>
        </TabsList>

        <TabsContent className="space-y-6" value="general">
          <GeneralSettingsTab />
        </TabsContent>

        <TabsContent className="space-y-6" value="work-schedule">
          <WorkScheduleTab />
        </TabsContent>

        <TabsContent className="space-y-6" value="policies">
          <PoliciesTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { AddEmployeeDialog } from "@/features/employees/components/add-employee-dialog";
import { EmployeeFilters } from "@/features/employees/components/employee-filters";
import { EmployeeTable } from "@/features/employees/components/employee-table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { useTRPC } from "@/shared/lib/trpc";
import { authMiddleware } from "@/shared/middlewares/auth";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard/employees/")({
  component: RouteComponent,
  server: {
    middleware: [authMiddleware],
  },
});

function RouteComponent() {
  const trpc = useTRPC();
  const { data: employees } = useQuery(
    trpc.employee.listEmployees.queryOptions()
  );
  const count = employees?.length ?? 0;

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-bold text-3xl">Employee Management</h1>
          <p className="text-muted-foreground">
            Manage your team members and their access
          </p>
        </div>
        <AddEmployeeDialog />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Team Members</CardTitle>
              <CardDescription>
                {count} employee{count !== 1 ? "s" : ""}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <EmployeeFilters />

          <EmployeeTable />
        </CardContent>
      </Card>
    </div>
  );
}

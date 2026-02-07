import { Button } from "@/shared/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { Delete02Icon, Edit02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "@/shared/lib/utils";

// Mock data - will be replaced with tRPC
export const mockEmployees = [
  {
    id: "1",
    name: "Alice Johnson",
    email: "alice@example.com",
    jobTitle: "Senior Developer",
    joinDate: "2024-01-15",
    status: "active",
  },
  {
    id: "2",
    name: "Bob Smith",
    email: "bob@example.com",
    jobTitle: "Product Manager",
    joinDate: "2024-02-01",
    status: "active",
  },
  {
    id: "3",
    name: "Carol Williams",
    email: "carol@example.com",
    jobTitle: "UX Designer",
    joinDate: "2023-11-20",
    status: "inactive",
  },
  {
    id: "4",
    name: "David Brown",
    email: "david@example.com",
    jobTitle: "Backend Developer",
    joinDate: "2024-03-10",
    status: "active",
  },
];

export function EmployeeTable() {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Job Title</TableHead>
            <TableHead>Join Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {mockEmployees.length === 0 ? (
            <TableRow>
              <TableCell
                className="py-8 text-center text-muted-foreground"
                colSpan={6}
              >
                No employees found
              </TableCell>
            </TableRow>
          ) : (
            mockEmployees.map((employee) => (
              <TableRow key={employee.id}>
                <TableCell className="font-medium">{employee.name}</TableCell>
                <TableCell className="text-muted-foreground">
                  {employee.email}
                </TableCell>
                <TableCell>{employee.jobTitle}</TableCell>
                <TableCell>
                  {new Date(employee.joinDate).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2.5 py-0.5 font-medium text-xs",
                      employee.status === "active"
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400"
                    )}
                  >
                    {employee.status === "active" ? "Active" : "Inactive"}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button size="icon" variant="ghost">
                      <HugeiconsIcon icon={Edit02Icon} />
                    </Button>
                    <Button size="icon" variant="ghost">
                      <HugeiconsIcon icon={Delete02Icon} />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

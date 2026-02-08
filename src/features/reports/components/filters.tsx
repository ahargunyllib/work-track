import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { useTRPC } from "@/shared/lib/trpc";
import { useQuery } from "@tanstack/react-query";

type FiltersProps = {
  selectedMonth: string;
  selectedEmployeeId: string;
  onMonthChange: (month: string) => void;
  onEmployeeChange: (id: string) => void;
};

function getLastMonths(count: number): { value: string; label: string }[] {
  const months: { value: string; label: string }[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
    months.push({ value, label });
  }
  return months;
}

export const Filters = ({
  selectedMonth,
  selectedEmployeeId,
  onMonthChange,
  onEmployeeChange,
}: FiltersProps) => {
  const trpc = useTRPC();
  const { data: employees } = useQuery(
    trpc.employee.listEmployees.queryOptions()
  );

  const monthOptions = getLastMonths(12);

  return (
    <div className="flex gap-4">
      <Select
        onValueChange={(v) => v && onMonthChange(v)}
        value={selectedMonth}
      >
        <SelectTrigger className="w-50">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {monthOptions.map((m) => (
            <SelectItem key={m.value} value={m.value}>
              {m.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        onValueChange={(v) => v && onEmployeeChange(v)}
        value={selectedEmployeeId}
      >
        <SelectTrigger className="w-50">
          <SelectValue placeholder="Select employee" />
        </SelectTrigger>
        <SelectContent>
          {employees?.map((emp) => (
            <SelectItem key={emp.id} value={emp.id}>
              {emp.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

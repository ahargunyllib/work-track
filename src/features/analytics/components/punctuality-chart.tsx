import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Chart02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const punctualityData = [
  { name: "On Time", value: 16, color: "#22c55e" },
  { name: "Late", value: 2, color: "#f59e0b" },
  { name: "Absent", value: 2, color: "#ef4444" },
];

export function PunctualityChart() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <HugeiconsIcon className="size-5 text-primary" icon={Chart02Icon} />
          <div>
            <CardTitle>Punctuality Distribution</CardTitle>
            <CardDescription>Current month breakdown</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer height={300} width="100%">
          <PieChart>
            <Pie
              cx="50%"
              cy="50%"
              data={punctualityData}
              dataKey="value"
              innerRadius={60}
              label={({ name, percent }) =>
                `${name} ${(percent * 100).toFixed(0)}%`
              }
              labelLine={false}
              outerRadius={100}
            >
              {punctualityData.map((entry) => (
                <Cell fill={entry.color} key={entry.name} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

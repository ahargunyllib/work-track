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

type PunctualityData = {
  onTime: number;
  late: number;
  absent: number;
};

type PunctualityChartProps = {
  data: PunctualityData;
};

export function PunctualityChart({ data }: PunctualityChartProps) {
  const chartData = [
    { name: "On Time", value: data.onTime, color: "#22c55e" },
    { name: "Late", value: data.late, color: "#f59e0b" },
    { name: "Absent", value: data.absent, color: "#ef4444" },
  ];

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
              data={chartData}
              dataKey="value"
              innerRadius={60}
              label={({ name, percent }) =>
                `${name} ${(percent * 100).toFixed(0)}%`
              }
              labelLine={false}
              outerRadius={100}
            >
              {chartData.map((entry) => (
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

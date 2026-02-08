import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type MonthTrend = {
  month: string;
  presentDays: number;
  lateDays: number;
  absentDays: number;
};

type MonthlyComparisonChartProps = {
  data: MonthTrend[];
};

function formatMonthLabel(month: string) {
  const [year, m] = month.split("-");
  const d = new Date(Number(year), Number(m) - 1, 1);
  return d.toLocaleDateString("en-US", { month: "short" });
}

export function MonthlyComparisonChart({ data }: MonthlyComparisonChartProps) {
  const chartData = data.map((d) => ({
    month: formatMonthLabel(d.month),
    present: d.presentDays,
    late: d.lateDays,
    absent: d.absentDays,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Attendance Comparison</CardTitle>
        <CardDescription>Present, Late, and Absent days</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer height={300} width="100%">
          <LineChart data={chartData}>
            <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              fontSize={12}
              stroke="hsl(var(--muted-foreground))"
            />
            <YAxis fontSize={12} stroke="hsl(var(--muted-foreground))" />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
            />
            <Legend />
            <Line
              dataKey="present"
              name="Present"
              stroke="#22c55e"
              strokeWidth={2}
              type="monotone"
            />
            <Line
              dataKey="late"
              name="Late"
              stroke="#f59e0b"
              strokeWidth={2}
              type="monotone"
            />
            <Line
              dataKey="absent"
              name="Absent"
              stroke="#ef4444"
              strokeWidth={2}
              type="monotone"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

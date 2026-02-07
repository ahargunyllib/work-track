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

const sixMonthTrends = [
  { month: "Sep", score: 92, present: 20, late: 2, absent: 0 },
  { month: "Oct", score: 88, present: 18, late: 3, absent: 1 },
  { month: "Nov", score: 95, present: 21, late: 1, absent: 0 },
  { month: "Dec", score: 90, present: 19, late: 2, absent: 1 },
  { month: "Jan", score: 93, present: 20, late: 1, absent: 1 },
  { month: "Feb", score: 94.5, present: 18, late: 2, absent: 2 },
];

export function MonthlyComparisonChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Attendance Comparison</CardTitle>
        <CardDescription>Present, Late, and Absent days</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer height={300} width="100%">
          <LineChart data={sixMonthTrends}>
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

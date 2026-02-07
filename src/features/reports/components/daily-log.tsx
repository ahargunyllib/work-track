import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { cn } from "@/shared/lib/utils";

const mockDailyLog = [
  {
    date: "Feb 1",
    checkIn: "8:45 AM",
    checkOut: "5:30 PM",
    status: "on_time",
    penalty: 0,
  },
  {
    date: "Feb 2",
    checkIn: "9:10 AM",
    checkOut: "5:15 PM",
    status: "late",
    penalty: 1.0,
  },
  {
    date: "Feb 3",
    checkIn: "8:30 AM",
    checkOut: "5:45 PM",
    status: "on_time",
    penalty: 0,
  },
  { date: "Feb 4", checkIn: "—", checkOut: "—", status: "absent", penalty: 0 },
  {
    date: "Feb 5",
    checkIn: "8:55 AM",
    checkOut: "5:20 PM",
    status: "on_time",
    penalty: 0,
  },
];

export const DailyLog = () => {
  const getStatusClass = (status: string) => {
    switch (status) {
      case "on_time":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "late":
        return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400";
      default:
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "on_time":
        return "On Time";
      case "late":
        return "Late";
      default:
        return "Absent";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Attendance Log</CardTitle>
        <CardDescription>
          Detailed check-in and check-out records
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Check In</TableHead>
                <TableHead>Check Out</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Penalty</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockDailyLog.map((day) => (
                <TableRow key={day.date}>
                  <TableCell className="font-medium">{day.date}</TableCell>
                  <TableCell>{day.checkIn}</TableCell>
                  <TableCell>{day.checkOut}</TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 font-medium text-xs",
                        getStatusClass(day.status)
                      )}
                    >
                      {getStatusLabel(day.status)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    {day.penalty > 0 ? (
                      <span className="font-medium text-amber-600 dark:text-amber-400">
                        -{day.penalty}%
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};

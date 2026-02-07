import { Button } from "@/shared/components/ui/button";
import { Calendar03Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { AddHolidayDialog } from "./add-holiday-dialog";

const mockHolidays = [
  {
    id: "1",
    name: "New Year's Day",
    date: "2026-01-01",
    type: "public_holiday",
  },
  {
    id: "2",
    name: "Independence Day",
    date: "2026-07-04",
    type: "public_holiday",
  },
  {
    id: "3",
    name: "Christmas Day",
    date: "2026-12-25",
    type: "public_holiday",
  },
];

export const PublicHolidayCard = () => {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Company Holidays</CardTitle>
            <CardDescription>
              Days when attendance is not required
            </CardDescription>
          </div>
          <AddHolidayDialog />
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {mockHolidays.map((holiday) => (
            <div
              className="flex items-center justify-between rounded-lg border bg-card p-4 transition-colors hover:bg-accent/50"
              key={holiday.id}
            >
              <div className="flex items-center gap-4">
                <div className="flex size-14 items-center justify-center rounded-lg bg-primary/10">
                  <HugeiconsIcon
                    className="size-6 text-primary"
                    icon={Calendar03Icon}
                  />
                </div>
                <div>
                  <p className="font-semibold">{holiday.name}</p>
                  <p className="text-muted-foreground text-sm">
                    {new Date(holiday.date).toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>
              <Button size="icon" variant="ghost">
                <HugeiconsIcon
                  className="text-destructive"
                  icon={Delete02Icon}
                />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

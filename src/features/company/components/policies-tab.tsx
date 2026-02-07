import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

export function PoliciesTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Attendance Policies</CardTitle>
        <CardDescription>
          Configure rules and penalties for attendance
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="penaltyRate">
            Late Penalty Rate (% per 10 minutes)
          </Label>
          <Input
            defaultValue="1.0"
            id="penaltyRate"
            min="0"
            step="0.1"
            type="number"
          />
          <p className="text-muted-foreground text-xs">
            Percentage deducted for every 10 minutes an employee is late
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="sickLeave">
            Sick Leave Retroactive Window (days)
          </Label>
          <Input
            defaultValue="3"
            id="sickLeave"
            max="30"
            min="1"
            type="number"
          />
          <p className="text-muted-foreground text-xs">
            Maximum number of days back employees can request sick leave
          </p>
        </div>

        <div className="flex justify-end pt-4">
          <Button>Save Changes</Button>
        </div>
      </CardContent>
    </Card>
  );
}

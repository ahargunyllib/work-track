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

export function WorkScheduleTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Working Hours</CardTitle>
        <CardDescription>Define your standard work schedule</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="startTime">Work Start Time</Label>
            <Input defaultValue="09:00" id="startTime" type="time" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="endOfDay">End of Day Cutoff</Label>
            <Input defaultValue="23:59" id="endOfDay" type="time" />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="gracePeriod">Grace Period (minutes)</Label>
          <Input
            defaultValue="15"
            id="gracePeriod"
            max="60"
            min="0"
            type="number"
          />
          <p className="text-muted-foreground text-xs">
            Time window where employees can check in without being marked late
          </p>
        </div>

        <div className="flex justify-end pt-4">
          <Button>Save Changes</Button>
        </div>
      </CardContent>
    </Card>
  );
}

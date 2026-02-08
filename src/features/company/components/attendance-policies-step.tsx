import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

type AttendancePoliciesStepProps = {
  data?: {
    name: string;
    country: string;
    workStartTime: string;
    gracePeriodMinutes: number;
    latePenaltyRate: number;
  };
  onChange?: (field: string, value: number) => void;
};

export function AttendancePoliciesStep({
  data,
  onChange,
}: AttendancePoliciesStepProps) {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="penaltyRate">Late Penalty Rate (% per 10 min)</Label>
        <Input
          id="penaltyRate"
          min="0"
          onChange={(e) =>
            onChange?.("latePenaltyRate", Number.parseFloat(e.target.value))
          }
          step="0.1"
          type="number"
          value={data?.latePenaltyRate || 0}
        />
        <p className="text-muted-foreground text-xs">
          Penalty deduction percentage for every 10 minutes late
        </p>
      </div>

      <div className="rounded-lg bg-muted p-4">
        <h4 className="mb-2 font-semibold">Summary</h4>
        <dl className="space-y-1 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Company:</dt>
            <dd className="font-medium">{data?.name || "—"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Country:</dt>
            <dd className="font-medium">{data?.country || "—"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Work Starts:</dt>
            <dd className="font-medium">{data?.workStartTime || "—"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Grace Period:</dt>
            <dd className="font-medium">
              {data?.gracePeriodMinutes
                ? `${data.gracePeriodMinutes} minutes`
                : "—"}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Late Penalty:</dt>
            <dd className="font-medium">
              {data?.latePenaltyRate
                ? `${data.latePenaltyRate}% per 10 min`
                : "—"}
            </dd>
          </div>
        </dl>
      </div>
    </>
  );
}

import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";

type CompanyInfoStepProps = {
  data?: {
    name: string;
    country: string;
    timezone: string;
  };
  onChange?: (field: string, value: string) => void;
};

export function CompanyInfoStep({ data, onChange }: CompanyInfoStepProps) {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="title">Company Name</Label>
        <Input
          id="title"
          onChange={(e) => onChange?.("name", e.target.value)}
          placeholder="Acme Corporation"
          value={data?.name || ""}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="country">Country</Label>
        <Select
          onValueChange={(value) => value && onChange?.("country", value)}
          value={data?.country || ""}
        >
          <SelectTrigger id="country">
            <SelectValue placeholder="Select country" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="US">United States</SelectItem>
            <SelectItem value="GB">United Kingdom</SelectItem>
            <SelectItem value="CA">Canada</SelectItem>
            <SelectItem value="AU">Australia</SelectItem>
            <SelectItem value="ID">Indonesia</SelectItem>
            <SelectItem value="SG">Singapore</SelectItem>
            <SelectItem value="MY">Malaysia</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-muted-foreground text-xs">
          Cannot be changed after creation
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="timezone">Timezone</Label>
        <Select
          onValueChange={(value) => value && onChange?.("timezone", value)}
          value={data?.timezone || ""}
        >
          <SelectTrigger id="timezone">
            <SelectValue placeholder="Select timezone" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
            <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
            <SelectItem value="America/Los_Angeles">
              Pacific Time (PT)
            </SelectItem>
            <SelectItem value="Europe/London">London (GMT)</SelectItem>
            <SelectItem value="Asia/Jakarta">Jakarta (WIB)</SelectItem>
            <SelectItem value="Asia/Singapore">Singapore (SGT)</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-muted-foreground text-xs">
          Cannot be changed after creation
        </p>
      </div>
    </>
  );
}

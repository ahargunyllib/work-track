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

export function GeneralSettingsTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Company Information</CardTitle>
        <CardDescription>Basic details about your organization</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="companyName">Company Name</Label>
          <Input
            defaultValue="Acme Corporation"
            id="companyName"
            placeholder="Company name"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>
            <Input
              className="bg-muted"
              defaultValue="United States"
              disabled
              id="country"
            />
            <p className="text-muted-foreground text-xs">Cannot be changed</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="timezone">Timezone</Label>
            <Input
              className="bg-muted"
              defaultValue="America/New_York (ET)"
              disabled
              id="timezone"
            />
            <p className="text-muted-foreground text-xs">Cannot be changed</p>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button>Save Changes</Button>
        </div>
      </CardContent>
    </Card>
  );
}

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
import { useTRPC } from "@/shared/lib/trpc";
import { Copy02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

export function GeneralSettingsTab() {
  const trpc = useTRPC();
  const { data: company, isLoading } = useQuery(
    trpc.company.getCompanyInfo.queryOptions()
  );
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Company Information</CardTitle>
          <CardDescription>Loading...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!company) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Company Information</CardTitle>
          <CardDescription>No company data found</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Company Information</CardTitle>
          <CardDescription>
            Basic details about your organization
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="companyName">Company Name</Label>
            <Input
              disabled
              id="companyName"
              placeholder="Company name"
              value={company.name}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Input
                className="bg-muted"
                disabled
                id="country"
                value={company.country}
              />
              <p className="text-muted-foreground text-xs">Cannot be changed</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone">Timezone</Label>
              <Input
                className="bg-muted"
                disabled
                id="timezone"
                value={company.timezone}
              />
              <p className="text-muted-foreground text-xs">Cannot be changed</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Company Code</CardTitle>
          <CardDescription>
            Share this code with other managers to invite them to your company
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <Input
              className="font-mono text-lg tracking-wider"
              readOnly
              value={company.code}
            />
            <Button
              onClick={() => copyToClipboard(company.code)}
              size="icon"
              variant="outline"
            >
              <HugeiconsIcon icon={Copy02Icon} />
            </Button>
          </div>
          {copied && (
            <p className="mt-2 text-green-600 text-sm">Copied to clipboard!</p>
          )}
        </CardContent>
      </Card>
    </>
  );
}

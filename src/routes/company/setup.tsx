import { AttendancePoliciesStep } from "@/features/company/components/attendance-policies-step";
import { CompanyInfoStep } from "@/features/company/components/company-info-step";
import { ProgressIndicator } from "@/features/company/components/progress-indicator";
import { WorkScheduleStep } from "@/features/company/components/work-schedule-step";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { authMiddleware } from "@/shared/middlewares/auth";

import { useTRPC } from "@/shared/lib/trpc";
import {
  Alert02Icon,
  Building02Icon,
  Login01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/company/setup")({
  component: RouteComponent,
  server: {
    middleware: [authMiddleware],
  },
});

type SetupMode = "choice" | "create" | "join";

function RouteComponent() {
  const trpc = useTRPC();
  const navigate = Route.useNavigate();
  const [mode, setMode] = useState<SetupMode>("choice");
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [companyCode, setCompanyCode] = useState("");

  // Form data for company creation
  const [companyData, setCompanyData] = useState({
    name: "",
    country: "",
    timezone: "",
    workStartTime: "",
    workEndTime: "",
    gracePeriodMinutes: 15,
    latePenaltyRate: 1,
  });

  const createCompanyMutation = useMutation(
    trpc.company.createCompany.mutationOptions({
      onSuccess: () => {
        navigate({ to: "/dashboard" });
      },
      onError: (err) => {
        setError(err.message || "Failed to create company");
      },
    })
  );

  const joinCompanyMutation = useMutation(
    trpc.company.joinCompanyByCode.mutationOptions({
      onSuccess: () => {
        navigate({ to: "/dashboard" });
      },
      onError: (err) => {
        setError(err.message || "Failed to join company");
      },
    })
  );

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleCreateCompany = () => {
    setError(null);
    createCompanyMutation.mutate(companyData);
  };

  const handleJoinCompany = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!companyCode.trim()) {
      setError("Please enter a company code");
      return;
    }

    joinCompanyMutation.mutate({ code: companyCode.trim().toUpperCase() });
  };

  if (mode === "choice") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
        <div className="w-full max-w-4xl">
          <div className="mb-8 text-center">
            <h1 className="mb-2 font-bold text-4xl">Set Up Your Workspace</h1>
            <p className="text-muted-foreground">
              Create a new company or join an existing one
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card
              className="cursor-pointer transition-shadow hover:shadow-lg"
              onClick={() => setMode("create")}
            >
              <CardHeader>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <HugeiconsIcon
                    className="h-6 w-6 text-primary"
                    icon={Building02Icon}
                  />
                </div>
                <CardTitle>Create New Company</CardTitle>
                <CardDescription>
                  Set up a new workspace for your organization
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground text-sm">
                  <li>• Configure company settings</li>
                  <li>• Set work schedules and policies</li>
                  <li>• Invite other managers</li>
                  <li>• Manage employees</li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button className="w-full" onClick={() => setMode("create")}>
                  Create Company
                </Button>
              </CardFooter>
            </Card>

            <Card
              className="cursor-pointer transition-shadow hover:shadow-lg"
              onClick={() => setMode("join")}
            >
              <CardHeader>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <HugeiconsIcon
                    className="h-6 w-6 text-primary"
                    icon={Login01Icon}
                  />
                </div>
                <CardTitle>Join Existing Company</CardTitle>
                <CardDescription>
                  Use a company code to join as a manager
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground text-sm">
                  <li>• Enter your company code</li>
                  <li>• Instant access to workspace</li>
                  <li>• Collaborate with other managers</li>
                  <li>• Equal permissions</li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  onClick={() => setMode("join")}
                  variant="outline"
                >
                  Join Company
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (mode === "join") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <h1 className="mb-2 font-bold text-4xl">Join Company</h1>
            <p className="text-muted-foreground">
              Enter your company code to get started
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Company Code</CardTitle>
              <CardDescription>
                Ask your company admin for the unique company code
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form id="join-form" onSubmit={handleJoinCompany}>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="code">Company Code</FieldLabel>
                    <Input
                      className="uppercase"
                      id="code"
                      maxLength={10}
                      name="code"
                      onChange={(e) => {
                        setCompanyCode(e.target.value);
                        setError(null);
                      }}
                      placeholder="ABC12345"
                      type="text"
                      value={companyCode}
                    />
                  </Field>
                  {error && (
                    <Alert variant="destructive">
                      <HugeiconsIcon icon={Alert02Icon} />
                      <AlertTitle>Error</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                </FieldGroup>
              </form>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button onClick={() => setMode("choice")} variant="outline">
                Back
              </Button>
              <Button
                disabled={joinCompanyMutation.isPending}
                form="join-form"
                type="submit"
              >
                {joinCompanyMutation.isPending ? "Joining..." : "Join Company"}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center">
          <h1 className="font-bold text-4xl">Create Your Company</h1>
          <p className="text-muted-foreground">
            Set up your workspace to start tracking attendance
          </p>
        </div>

        <ProgressIndicator currentStep={step} totalSteps={3} />

        <Card>
          <CardHeader>
            <CardTitle>
              {step === 1 && "Company Information"}
              {step === 2 && "Work Schedule"}
              {step === 3 && "Attendance Policies"}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Basic details about your organization"}
              {step === 2 && "Define your working hours and timezone"}
              {step === 3 && "Configure attendance rules and penalties"}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {step === 1 && (
              <CompanyInfoStep
                data={companyData}
                onChange={(field, value) =>
                  setCompanyData({ ...companyData, [field]: value })
                }
              />
            )}

            {step === 2 && (
              <WorkScheduleStep
                data={companyData}
                onChange={(field, value) =>
                  setCompanyData({ ...companyData, [field]: value })
                }
              />
            )}

            {step === 3 && (
              <AttendancePoliciesStep
                data={companyData}
                onChange={(field, value) =>
                  setCompanyData({ ...companyData, [field]: value })
                }
              />
            )}

            {error && (
              <Alert variant="destructive">
                <HugeiconsIcon icon={Alert02Icon} />
                <AlertTitle>Error Creating Company</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </CardContent>

          <CardFooter className="flex justify-between">
            <Button
              disabled={step === 1}
              onClick={step === 1 ? () => setMode("choice") : handlePrevious}
              variant="outline"
            >
              {step === 1 ? "Back" : "Previous"}
            </Button>
            {step < 3 ? (
              <Button onClick={handleNext}>Next</Button>
            ) : (
              <Button
                disabled={createCompanyMutation.isPending}
                onClick={handleCreateCompany}
              >
                {createCompanyMutation.isPending
                  ? "Creating..."
                  : "Create Company"}
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

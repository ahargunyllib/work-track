import { AttendancePoliciesStep } from "@/features/company/components/attendance-policies-step";
import { CompanyInfoStep } from "@/features/company/components/company-info-step";
import { ProgressIndicator } from "@/features/company/components/progress-indicator";
import { WorkScheduleStep } from "@/features/company/components/work-schedule-step";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { authMiddleware } from "@/shared/middlewares/auth";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/dashboard/company/create")({
  component: RouteComponent,
  server: {
    middleware: [authMiddleware],
  },
});

function RouteComponent() {
  const [step, setStep] = useState(1);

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

  const handleSubmit = () => {
    // Will connect to tRPC later
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="mb-2 font-bold text-4xl">Create Your Company</h1>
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
            {step === 1 && <CompanyInfoStep />}

            {step === 2 && <WorkScheduleStep />}

            {step === 3 && <AttendancePoliciesStep />}
          </CardContent>

          <CardFooter className="flex justify-between">
            <Button
              disabled={step === 1}
              onClick={handlePrevious}
              variant="outline"
            >
              Previous
            </Button>
            {step < 3 ? (
              <Button onClick={handleNext}>Next</Button>
            ) : (
              <Button onClick={handleSubmit}>Create Company</Button>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

import { registerInput } from "@/server/trpc/dtos/auth";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { authClient } from "@/shared/lib/auth/client";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useForm } from "@tanstack/react-form";
import { Link, createFileRoute } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { useState } from "react";
import { z } from "zod";
import { AppLogo } from "../../shared/components/app-logo";

export const Route = createFileRoute("/auth/register")({
  component: RouteComponent,
  validateSearch: zodValidator(
    z.object({
      callbackUrl: z.string().optional(),
    })
  ),
});

function RouteComponent() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const [error, setError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    validators: {
      onSubmit: registerInput,
    },
    onSubmit: async ({ value }) => {
      setError(null);
      const { error: signUpError } = await authClient.signUp.email({
        name: value.name,
        email: value.email,
        password: value.password,
      });
      if (signUpError) {
        setError(signUpError.message || "An unknown error occurred");
        return;
      }

      const callbackUrl = search.callbackUrl || "/company/setup";
      navigate({ to: callbackUrl });
    },
  });

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <AuthBrandPanel
        description="Create your account to start managing your team's attendance with precision and ease."
        features={[
          "Set up your company workspace in minutes",
          "Invite managers and add employees",
          "Configure work hours, grace periods & penalties",
        ]}
      />

      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm space-y-8">
          <div className="space-y-2">
            <h1 className="font-semibold text-2xl tracking-tight">
              Create your account
            </h1>
            <p className="text-muted-foreground text-sm">
              Get started with WorkTrack for free
            </p>
          </div>

          <form
            id="register-form"
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
          >
            <FieldGroup>
              <form.Field name="name">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;

                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Full name</FieldLabel>
                      <Input
                        aria-invalid={isInvalid}
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={(e) => {
                          field.handleChange(e.target.value);
                          setError(null);
                        }}
                        placeholder="John Doe"
                        type="text"
                        value={field.state.value}
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              </form.Field>

              <form.Field name="email">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;

                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                      <Input
                        aria-invalid={isInvalid}
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={(e) => {
                          field.handleChange(e.target.value);
                          setError(null);
                        }}
                        placeholder="you@company.com"
                        type="email"
                        value={field.state.value}
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              </form.Field>

              <form.Field name="password">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;

                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                      <Input
                        aria-invalid={isInvalid}
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={(e) => {
                          field.handleChange(e.target.value);
                          setError(null);
                        }}
                        placeholder="••••••••"
                        type="password"
                        value={field.state.value}
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              </form.Field>

              <form.Field name="confirmPassword">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;

                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>
                        Confirm password
                      </FieldLabel>
                      <Input
                        aria-invalid={isInvalid}
                        id={field.name}
                        name={field.name}
                        onBlur={field.handleBlur}
                        onChange={(e) => {
                          field.handleChange(e.target.value);
                          setError(null);
                        }}
                        placeholder="••••••••"
                        type="password"
                        value={field.state.value}
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              </form.Field>

              {error && (
                <Alert variant="destructive">
                  <HugeiconsIcon icon={Alert02Icon} />
                  <AlertTitle>Registration failed</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </FieldGroup>
          </form>

          <div className="space-y-3">
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button
                  className="w-full"
                  disabled={isSubmitting}
                  form="register-form"
                  type="submit"
                >
                  {isSubmitting ? "Creating account…" : "Create account"}
                </Button>
              )}
            </form.Subscribe>

            <p className="text-center text-muted-foreground text-sm">
              Already have an account?{" "}
              <Link
                className="text-foreground underline underline-offset-4 hover:opacity-80"
                to="/auth/login"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthBrandPanel({
  description,
  features,
}: {
  description: string;
  features: string[];
}) {
  return (
    <div className="relative hidden flex-col justify-between overflow-hidden bg-foreground p-10 text-background lg:flex">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "radial-gradient(circle, currentColor 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative z-10">
        <div className="flex items-center gap-2">
          <AppLogo />
          <span className="font-semibold">WorkTrack</span>
        </div>
      </div>

      <div className="relative z-10 space-y-6">
        <div className="space-y-2">
          <h2 className="font-semibold text-3xl leading-tight">
            Attendance management,
            <br />
            <span className="text-primary">simplified.</span>
          </h2>
          <p className="text-background/60 text-sm leading-relaxed">
            {description}
          </p>
        </div>

        <ul className="space-y-3">
          {features.map((feature) => (
            <li className="flex items-center gap-3 text-sm" key={feature}>
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20">
                <svg
                  className="h-3 w-3 text-primary"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  viewBox="0 0 24 24"
                >
                  <title>Check mark icon for feature list item</title>
                  <path
                    d="M5 13l4 4L19 7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <span className="text-background/80">{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative z-10">
        <p className="text-background/40 text-xs">
          &copy; {new Date().getFullYear()} WorkTrack. All rights reserved.
        </p>
      </div>
    </div>
  );
}

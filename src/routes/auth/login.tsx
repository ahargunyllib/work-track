import { useTRPC } from "@/shared/lib/trpc";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { useState } from "react";
import { z } from "zod";

export const Route = createFileRoute("/auth/login")({
  component: RouteComponent,
  validateSearch: zodValidator(
    z.object({
      callbackUrl: z.url().optional(),
    })
  ),
});

function RouteComponent() {
  const trpc = useTRPC();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [error, setError] = useState<string | null>(null);

  const loginMutation = useMutation(trpc.auth.login.mutationOptions());

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    loginMutation.mutate(
      {
        email: event.currentTarget.email.value,
        password: event.currentTarget.password.value,
      },
      {
        onSuccess: () => {
          const callbackUrl = search.callbackUrl || "/dashboard";

          navigate({ to: callbackUrl });
        },

        onError: (err) => {
          setError(err.message);
        },
      }
    );
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center">
      <div className="w-full max-w-md space-y-8 rounded-md border border-gray-300 p-6">
        <h2 className="mt-6 text-center font-bold text-3xl text-gray-900 tracking-tight">
          Login to your account
        </h2>
        {error && (
          <div className="rounded-md bg-destructive/10 p-4">
            <p className="text-destructive text-sm">{error}</p>
          </div>
        )}
        <form className="mt-8 space-y-6" method="POST" onSubmit={handleSubmit}>
          <input name="remember" type="hidden" value="true" />
          <div className="-space-y-px rounded-md shadow-sm">
            <div>
              <label className="sr-only" htmlFor="email-address">
                Email address
              </label>
              <input
                autoComplete="email"
                className="relative block w-full appearance-none rounded-none rounded-t-md border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-500 focus:z-10 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                id="email-address"
                name="email"
                placeholder="Email address"
                required
                type="email"
              />
            </div>
            <div>
              <label className="sr-only" htmlFor="password">
                Password
              </label>
              <input
                autoComplete="current-password"
                className="relative block w-full appearance-none rounded-none rounded-b-md border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-500 focus:z-10 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                id="password"
                name="password"
                placeholder="Password"
                required
                type="password"
              />
            </div>
          </div>

          <div>
            <button
              className="group relative flex w-full justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 font-medium text-sm text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              type="submit"
            >
              Login
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

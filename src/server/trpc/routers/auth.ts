import { auth } from "@/shared/lib/auth";
import { loginInput, registerInput } from "../dtos/auth";
import { createTRPCRouter, publicProcedure } from "../init";

export const authRouter = createTRPCRouter({
  login: publicProcedure.input(loginInput).mutation(async ({ input }) => {
    const { email, password } = input;

    await auth.api.signInEmail({
      body: {
        email,
        password,
      },
    });
  }),
  register: publicProcedure.input(registerInput).mutation(async ({ input }) => {
    const { name, email, password } = input;

    await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
      },
    });
  }),
});

import { Elysia, t } from "elysia";
import { registerUserService } from "../services/users-service";

export const usersRoute = new Elysia({ prefix: "/api" }).post(
  "/",
  async ({ body, set }) => {
    const result = await registerUserService(body);

    if (!result.success) {
      set.status = result.statusCode;
      return {
        error: result.error,
      };
    }

    return {
      data: result.data,
    };
  },
  {
    body: t.Object({
      name: t.String(),
      email: t.String(),
      password: t.String(),
    }),
  }
);

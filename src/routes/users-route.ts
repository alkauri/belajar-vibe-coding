import { Elysia, t } from "elysia";
import {
  registerUserService,
  loginUserService,
  getCurrentUserService,
  logoutUserService,
} from "../services/users-service";

export const usersRoute = new Elysia({ prefix: "/api" })
  .post(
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
  )
  .post(
    "/users/login",
    async ({ body, set }) => {
      const result = await loginUserService(body);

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
        email: t.String(),
        password: t.String(),
      }),
    }
  )
  .post(
    "/login",
    async ({ body, set }) => {
      const result = await loginUserService(body);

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
        email: t.String(),
        password: t.String(),
      }),
    }
  )
  .get("/users/current", async ({ headers, set }) => {
    const authorization = headers["authorization"];

    if (!authorization || !authorization.startsWith("Bearer ")) {
      set.status = 401;
      return {
        error: "Unauthorized",
      };
    }

    const token = authorization.slice(7).trim();
    const result = await getCurrentUserService(token);

    if (!result.success) {
      set.status = result.statusCode;
      return {
        error: result.error,
      };
    }

    return {
      data: result.data,
    };
  })
  .delete("/users/logout", async ({ headers, set }) => {
    const authorization = headers["authorization"];

    if (!authorization || !authorization.startsWith("Bearer ")) {
      set.status = 401;
      return {
        error: "Unauthorized",
      };
    }

    const token = authorization.slice(7).trim();
    const result = await logoutUserService(token);

    if (!result.success) {
      set.status = result.statusCode;
      return {
        error: result.error,
      };
    }

    return {
      data: result.data,
    };
  })
  .delete("/logout", async ({ headers, set }) => {
    const authorization = headers["authorization"];

    if (!authorization || !authorization.startsWith("Bearer ")) {
      set.status = 401;
      return {
        error: "Unauthorized",
      };
    }

    const token = authorization.slice(7).trim();
    const result = await logoutUserService(token);

    if (!result.success) {
      set.status = result.statusCode;
      return {
        error: result.error,
      };
    }

    return {
      data: result.data,
    };
  });

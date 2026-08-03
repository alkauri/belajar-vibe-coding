import { Elysia, t } from "elysia";
import {
  registerUserService,
  loginUserService,
  getCurrentUserService,
  logoutUserService,
} from "../services/users-service";
import { getBearerToken } from "../utils/auth";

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
        name: t.String({ maxLength: 255 }),
        email: t.String({ maxLength: 255, format: "email" }),
        password: t.String({ maxLength: 255 }),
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
        email: t.String({ maxLength: 255, format: "email" }),
        password: t.String({ maxLength: 255 }),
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
        email: t.String({ maxLength: 255, format: "email" }),
        password: t.String({ maxLength: 255 }),
      }),
    }
  )
  .get("/users/current", async ({ headers, set }) => {
    const token = getBearerToken(headers);

    if (!token) {
      set.status = 401;
      return {
        error: "Unauthorized",
      };
    }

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
    const token = getBearerToken(headers);

    if (!token) {
      set.status = 401;
      return {
        error: "Unauthorized",
      };
    }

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
    const token = getBearerToken(headers);

    if (!token) {
      set.status = 401;
      return {
        error: "Unauthorized",
      };
    }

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

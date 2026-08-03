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
        name: t.String({
          maxLength: 255,
          examples: ["Eko Kurniawan"],
          description: "Nama lengkap user (maks 255 karakter)",
        }),
        email: t.String({
          maxLength: 255,
          format: "email",
          examples: ["eko@example.com"],
          description: "Email unik user",
        }),
        password: t.String({
          maxLength: 255,
          examples: ["password123"],
          description: "Password akun user",
        }),
      }),
      response: {
        200: t.Object(
          { data: t.String({ examples: ["OK"] }) },
          { description: "Registrasi berhasil" }
        ),
        400: t.Object(
          { error: t.String({ examples: ["Email sudah terdaftar"] }) },
          { description: "Email sudah digunakan oleh user lain" }
        ),
        422: t.Object(
          { error: t.Unknown() },
          { description: "Format/Panjang input tidak valid" }
        ),
      },
      detail: {
        tags: ["Users"],
        summary: "Register new user",
        description: "Mendaftarkan akun pengguna baru ke dalam sistem.",
      },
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
        email: t.String({
          maxLength: 255,
          format: "email",
          examples: ["eko@example.com"],
          description: "Email terdaftar",
        }),
        password: t.String({
          maxLength: 255,
          examples: ["password123"],
          description: "Password akun user",
        }),
      }),
      response: {
        200: t.Object(
          {
            data: t.Object({
              token: t.String({ examples: ["b2d56a42-706f-45c1-8409-77edbca1585c"] }),
              user: t.Object({
                id: t.Number({ examples: [1] }),
                name: t.String({ examples: ["Eko Kurniawan"] }),
                email: t.String({ examples: ["eko@example.com"] }),
              }),
            }),
          },
          { description: "Login berhasil, mengembalikan token sesi" }
        ),
        400: t.Object(
          { error: t.String({ examples: ["Email atau password salah"] }) },
          { description: "Kredensial email/password salah" }
        ),
        422: t.Object(
          { error: t.Unknown() },
          { description: "Format input tidak valid" }
        ),
      },
      detail: {
        tags: ["Users"],
        summary: "User login",
        description: "Melakukan login pengguna dan mendapatkan token akses sesi.",
      },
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
        email: t.String({
          maxLength: 255,
          format: "email",
          examples: ["eko@example.com"],
          description: "Email terdaftar",
        }),
        password: t.String({
          maxLength: 255,
          examples: ["password123"],
          description: "Password akun user",
        }),
      }),
      response: {
        200: t.Object(
          {
            data: t.Object({
              token: t.String({ examples: ["b2d56a42-706f-45c1-8409-77edbca1585c"] }),
              user: t.Object({
                id: t.Number({ examples: [1] }),
                name: t.String({ examples: ["Eko Kurniawan"] }),
                email: t.String({ examples: ["eko@example.com"] }),
              }),
            }),
          },
          { description: "Login berhasil, mengembalikan token sesi" }
        ),
        400: t.Object(
          { error: t.String({ examples: ["Email atau password salah"] }) },
          { description: "Kredensial email/password salah" }
        ),
        422: t.Object(
          { error: t.Unknown() },
          { description: "Format input tidak valid" }
        ),
      },
      detail: {
        tags: ["Users"],
        summary: "User login (Alias)",
        description: "Endpoint alias untuk login pengguna.",
      },
    }
  )
  .get(
    "/users/current",
    async ({ headers, set }) => {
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
    },
    {
      response: {
        200: t.Object(
          {
            data: t.Object({
              id: t.Number({ examples: [1] }),
              name: t.String({ examples: ["Eko Kurniawan"] }),
              email: t.String({ examples: ["eko@example.com"] }),
              created_at: t.Any({ examples: ["2026-08-03T12:00:00.000Z"] }),
            }),
          },
          { description: "Berhasil mengembalikan profil pengguna aktif" }
        ),
        401: t.Object(
          { error: t.String({ examples: ["Unauthorized"] }) },
          { description: "Token tidak valid atau tidak dikirimkan" }
        ),
      },
      detail: {
        tags: ["Users"],
        summary: "Get current user profile",
        description: "Mengambil data informasi profil pengguna yang sedang login berdasarkan Bearer token.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .delete(
    "/users/logout",
    async ({ headers, set }) => {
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
    },
    {
      response: {
        200: t.Object(
          { data: t.String({ examples: ["OK"] }) },
          { description: "Logout berhasil, sesi terhapus" }
        ),
        401: t.Object(
          { error: t.String({ examples: ["Unauthorized"] }) },
          { description: "Token tidak valid atau tidak dikirimkan" }
        ),
      },
      detail: {
        tags: ["Users"],
        summary: "User logout",
        description: "Menghapus token sesi pengguna saat ini.",
        security: [{ bearerAuth: [] }],
      },
    }
  )
  .delete(
    "/logout",
    async ({ headers, set }) => {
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
    },
    {
      response: {
        200: t.Object(
          { data: t.String({ examples: ["OK"] }) },
          { description: "Logout berhasil, sesi terhapus" }
        ),
        401: t.Object(
          { error: t.String({ examples: ["Unauthorized"] }) },
          { description: "Token tidak valid atau tidak dikirimkan" }
        ),
      },
      detail: {
        tags: ["Users"],
        summary: "User logout (Alias)",
        description: "Endpoint alias untuk logout pengguna.",
        security: [{ bearerAuth: [] }],
      },
    }
  );

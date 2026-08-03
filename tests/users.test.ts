import { describe, it, expect, beforeEach } from "bun:test";
import { Elysia } from "elysia";
import { db } from "../src/db";
import { users, sessions } from "../src/db/schema";
import { usersRoute } from "../src/routes/users-route";

const app = new Elysia().use(usersRoute);

describe("Users API Unit Tests", () => {
  beforeEach(async () => {
    await db.delete(sessions);
    await db.delete(users);
  });

  describe("POST /api/ (Register User)", () => {
    it("should register a new user successfully", async () => {
      const response = await app.handle(
        new Request("http://localhost/api/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Eko Kurniawan",
            email: "eko@example.com",
            password: "password123",
          }),
        })
      );

      expect(response.status).toBe(200);
      const json = await response.json();
      expect(json).toEqual({ data: "OK" });
    });

    it("should fail when registering with an already existing email", async () => {
      await app.handle(
        new Request("http://localhost/api/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Eko Kurniawan",
            email: "eko@example.com",
            password: "password123",
          }),
        })
      );

      const response = await app.handle(
        new Request("http://localhost/api/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Eko Duplicate",
            email: "eko@example.com",
            password: "password456",
          }),
        })
      );

      expect(response.status).toBe(400);
      const json = await response.json();
      expect(json).toEqual({ error: "Email sudah terdaftar" });
    });

    it("should fail validation when email format is invalid", async () => {
      const response = await app.handle(
        new Request("http://localhost/api/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Eko Kurniawan",
            email: "invalid-email-format",
            password: "password123",
          }),
        })
      );

      expect(response.status).toBe(422);
    });

    it("should fail validation when name exceeds 255 characters", async () => {
      const longName = "a".repeat(300);
      const response = await app.handle(
        new Request("http://localhost/api/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: longName,
            email: "eko@example.com",
            password: "password123",
          }),
        })
      );

      expect(response.status).toBe(422);
    });

    it("should fail validation when required fields are missing", async () => {
      const response = await app.handle(
        new Request("http://localhost/api/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Eko Kurniawan",
          }),
        })
      );

      expect(response.status).toBe(422);
    });
  });

  describe("POST /api/users/login & POST /api/login (Login User)", () => {
    beforeEach(async () => {
      await app.handle(
        new Request("http://localhost/api/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Eko Kurniawan",
            email: "eko@example.com",
            password: "password123",
          }),
        })
      );
    });

    it("should login successfully with correct credentials", async () => {
      const response = await app.handle(
        new Request("http://localhost/api/users/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: "eko@example.com",
            password: "password123",
          }),
        })
      );

      expect(response.status).toBe(200);
      const json = await response.json();
      expect(json.data.token).toBeDefined();
      expect(json.data.user.email).toBe("eko@example.com");
      expect(json.data.user.name).toBe("Eko Kurniawan");
    });

    it("should login successfully via /api/login endpoint alias", async () => {
      const response = await app.handle(
        new Request("http://localhost/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: "eko@example.com",
            password: "password123",
          }),
        })
      );

      expect(response.status).toBe(200);
      const json = await response.json();
      expect(json.data.token).toBeDefined();
    });

    it("should fail login with non-existent email", async () => {
      const response = await app.handle(
        new Request("http://localhost/api/users/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: "notfound@example.com",
            password: "password123",
          }),
        })
      );

      expect(response.status).toBe(400);
      const json = await response.json();
      expect(json).toEqual({ error: "Email atau password salah" });
    });

    it("should fail login with wrong password", async () => {
      const response = await app.handle(
        new Request("http://localhost/api/users/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: "eko@example.com",
            password: "wrongpassword",
          }),
        })
      );

      expect(response.status).toBe(400);
      const json = await response.json();
      expect(json).toEqual({ error: "Email atau password salah" });
    });

    it("should fail validation with invalid email format", async () => {
      const response = await app.handle(
        new Request("http://localhost/api/users/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: "invalid-email",
            password: "password123",
          }),
        })
      );

      expect(response.status).toBe(422);
    });
  });

  describe("GET /api/users/current (Get Current User)", () => {
    let token: string;

    beforeEach(async () => {
      await app.handle(
        new Request("http://localhost/api/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Eko Kurniawan",
            email: "eko@example.com",
            password: "password123",
          }),
        })
      );

      const loginRes = await app.handle(
        new Request("http://localhost/api/users/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: "eko@example.com",
            password: "password123",
          }),
        })
      );

      const json = await loginRes.json();
      token = json.data.token;
    });

    it("should return current user data with valid Bearer token", async () => {
      const response = await app.handle(
        new Request("http://localhost/api/users/current", {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        })
      );

      expect(response.status).toBe(200);
      const json = await response.json();
      expect(json.data.name).toBe("Eko Kurniawan");
      expect(json.data.email).toBe("eko@example.com");
      expect(json.data.created_at).toBeDefined();
    });

    it("should return 401 when Authorization header is missing", async () => {
      const response = await app.handle(
        new Request("http://localhost/api/users/current", {
          method: "GET",
        })
      );

      expect(response.status).toBe(401);
      const json = await response.json();
      expect(json).toEqual({ error: "Unauthorized" });
    });

    it("should return 401 when Bearer token is invalid", async () => {
      const response = await app.handle(
        new Request("http://localhost/api/users/current", {
          method: "GET",
          headers: { Authorization: "Bearer invalid-token-123" },
        })
      );

      expect(response.status).toBe(401);
      const json = await response.json();
      expect(json).toEqual({ error: "Unauthorized" });
    });
  });

  describe("DELETE /api/users/logout & DELETE /api/logout (Logout User)", () => {
    let token: string;

    beforeEach(async () => {
      await app.handle(
        new Request("http://localhost/api/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Eko Kurniawan",
            email: "eko@example.com",
            password: "password123",
          }),
        })
      );

      const loginRes = await app.handle(
        new Request("http://localhost/api/users/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: "eko@example.com",
            password: "password123",
          }),
        })
      );

      const json = await loginRes.json();
      token = json.data.token;
    });

    it("should logout successfully with valid Bearer token", async () => {
      const response = await app.handle(
        new Request("http://localhost/api/users/logout", {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        })
      );

      expect(response.status).toBe(200);
      const json = await response.json();
      expect(json).toEqual({ data: "OK" });

      const currentRes = await app.handle(
        new Request("http://localhost/api/users/current", {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        })
      );
      expect(currentRes.status).toBe(401);
    });

    it("should logout successfully via /api/logout endpoint alias", async () => {
      const response = await app.handle(
        new Request("http://localhost/api/logout", {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        })
      );

      expect(response.status).toBe(200);
      const json = await response.json();
      expect(json).toEqual({ data: "OK" });
    });

    it("should return 401 when Authorization header is missing", async () => {
      const response = await app.handle(
        new Request("http://localhost/api/users/logout", {
          method: "DELETE",
        })
      );

      expect(response.status).toBe(401);
      const json = await response.json();
      expect(json).toEqual({ error: "Unauthorized" });
    });

    it("should return 401 when Bearer token is invalid", async () => {
      const response = await app.handle(
        new Request("http://localhost/api/users/logout", {
          method: "DELETE",
          headers: { Authorization: "Bearer invalid-token-123" },
        })
      );

      expect(response.status).toBe(401);
      const json = await response.json();
      expect(json).toEqual({ error: "Unauthorized" });
    });

    it("should return 401 when trying to logout twice with the same token", async () => {
      await app.handle(
        new Request("http://localhost/api/users/logout", {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        })
      );

      const response = await app.handle(
        new Request("http://localhost/api/users/logout", {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        })
      );

      expect(response.status).toBe(401);
      const json = await response.json();
      expect(json).toEqual({ error: "Unauthorized" });
    });
  });
});

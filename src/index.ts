import { Elysia } from "elysia";
import { swagger } from "@elysiajs/swagger";
import { db } from "./db";
import { users } from "./db/schema";
import { usersRoute } from "./routes/users-route";

const app = new Elysia()
  .use(
    swagger({
      documentation: {
        info: {
          title: "Belajar Vibe Coding API",
          description: "API Documentation for User Management and Authentication System",
          version: "1.0.0",
        },
        tags: [
          { name: "Users", description: "Authentication and User Management Endpoints" },
        ],
        components: {
          securitySchemes: {
            bearerAuth: {
              type: "http",
              scheme: "bearer",
              bearerFormat: "UUID",
              description: "Masukkan token sesi yang didapatkan dari API Login",
            },
          },
        },
      },
    })
  )
  .get("/", () => ({
    status: "ok",
    message: "Elysia server is running",
    timestamp: new Date().toISOString(),
  }))
  .get("/db-test", async () => {
    try {
      // Fetch users to verify DB connection works
      const allUsers = await db.select().from(users);
      return {
        status: "success",
        message: "Successfully queried the database",
        data: allUsers,
      };
    } catch (error: any) {
      return {
        status: "error",
        message: "Failed to query the database",
        error: error.message || error,
      };
    }
  })
  .use(usersRoute)
  .listen(process.env.PORT || 3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);

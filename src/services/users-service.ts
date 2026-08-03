import { eq } from "drizzle-orm";
import { db } from "../db";
import { users } from "../db/schema";

export interface RegisterUserPayload {
  name: string;
  email: string;
  password: string;
}

export type RegisterUserResult =
  | { success: true; data: string }
  | { success: false; error: string; statusCode: number };

export async function registerUserService(
  payload: RegisterUserPayload
): Promise<RegisterUserResult> {
  const { name, email, password } = payload;

  // 1. Check if email already exists
  const existingUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existingUsers.length > 0) {
    return {
      success: false,
      error: "Email sudah terdaftar",
      statusCode: 400,
    };
  }

  // 2. Hash password with bcrypt using Bun native password hashing
  const hashedPassword = await Bun.password.hash(password, {
    algorithm: "bcrypt",
    cost: 10,
  });

  // 3. Insert new user into database
  await db.insert(users).values({
    name,
    email,
    password: hashedPassword,
  });

  return {
    success: true,
    data: "OK",
  };
}

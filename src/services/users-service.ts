import { eq } from "drizzle-orm";
import { db } from "../db";
import { users, sessions } from "../db/schema";

export interface RegisterUserPayload {
  name: string;
  email: string;
  password: string;
}

export type RegisterUserResult =
  | { success: true; data: string }
  | { success: false; error: string; statusCode: number };

/**
 * Mendaftarkan (registrasi) pengguna baru ke dalam database.
 * Fungsi ini akan mengecek ketersediaan email, melakukan hashing password menggunakan bcrypt,
 * dan menyimpan data pengguna baru jika valid.
 * 
 * @param payload Data pendaftaran (name, email, password)
 * @returns Status berhasil atau gagal beserta pesan error jika email sudah terdaftar
 */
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

export interface LoginUserPayload {
  email: string;
  password: string;
}

export interface UserResponse {
  id: number;
  name: string;
  email: string;
}

export type LoginUserResult =
  | { success: true; data: { token: string; user: UserResponse } }
  | { success: false; error: string; statusCode: number };

/**
 * Melakukan proses login pengguna.
 * Fungsi ini memvalidasi email, memverifikasi password, dan men-generate session token baru.
 * Token sesi kemudian disimpan ke database dan dikembalikan kepada client.
 * 
 * @param payload Data login (email, password)
 * @returns Data token sesi beserta informasi pengguna jika berhasil, atau pesan error HTTP 400 jika gagal
 */
export async function loginUserService(
  payload: LoginUserPayload
): Promise<LoginUserResult> {
  const { email, password } = payload;

  // 1. Find user by email
  const foundUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  const user = foundUsers[0];

  if (!user) {
    return {
      success: false,
      error: "Email atau password salah",
      statusCode: 400,
    };
  }

  // 2. Verify password with Bun.password.verify
  const isPasswordValid = await Bun.password.verify(password, user.password);
  if (!isPasswordValid) {
    return {
      success: false,
      error: "Email atau password salah",
      statusCode: 400,
    };
  }

  // 3. Generate token and create session
  const token = crypto.randomUUID();
  await db.insert(sessions).values({
    token,
    userId: user.id,
  });

  return {
    success: true,
    data: {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    },
  };
}

export interface CurrentUserResponse {
  id: number;
  name: string;
  email: string;
  created_at: Date | string;
}

export type GetCurrentUserResult =
  | { success: true; data: CurrentUserResponse }
  | { success: false; error: string; statusCode: number };

/**
 * Mengambil data profil pengguna yang saat ini sedang login berdasarkan token sesi.
 * Melakukan verifikasi token dengan mencocokkannya ke database dan mengembalikan detail user.
 * 
 * @param token Bearer token sesi yang dikirim oleh client
 * @returns Profil pengguna atau pesan error Unauthorized jika token tidak valid/tidak ditemukan
 */
export async function getCurrentUserService(
  token: string
): Promise<GetCurrentUserResult> {
  if (!token) {
    return {
      success: false,
      error: "Unauthorized",
      statusCode: 401,
    };
  }

  const result = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      createdAt: users.createdAt,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.token, token))
    .limit(1);

  const currentUser = result[0];

  if (!currentUser) {
    return {
      success: false,
      error: "Unauthorized",
      statusCode: 401,
    };
  }

  return {
    success: true,
    data: {
      id: currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
      created_at: currentUser.createdAt,
    },
  };
}

export type LogoutUserResult =
  | { success: true; data: string }
  | { success: false; error: string; statusCode: number };

/**
 * Melakukan logout dengan menghapus token sesi yang bersangkutan dari database.
 * Setelah proses ini berhasil, token tersebut tidak bisa digunakan lagi untuk mengakses resource.
 * 
 * @param token Bearer token sesi yang ingin dihapus
 * @returns Status OK jika berhasil, atau Unauthorized jika token tidak ditemukan
 */
export async function logoutUserService(
  token: string
): Promise<LogoutUserResult> {
  if (!token) {
    return {
      success: false,
      error: "Unauthorized",
      statusCode: 401,
    };
  }

  // Directly delete session and check if any row was affected
  const [result] = await db.delete(sessions).where(eq(sessions.token, token));

  if (!result || result.affectedRows === 0) {
    return {
      success: false,
      error: "Unauthorized",
      statusCode: 401,
    };
  }

  return {
    success: true,
    data: "OK",
  };
}

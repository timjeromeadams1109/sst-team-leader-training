import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";

// No fallback: when ADMIN_JWT_SECRET is unset or empty, admin access is refused.
const JWT_SECRET = process.env.ADMIN_JWT_SECRET
  ? new TextEncoder().encode(process.env.ADMIN_JWT_SECRET)
  : null;
const COOKIE_NAME = "sst-admin-token";

export async function verifyPassword(password: string): Promise<boolean> {
  if (!JWT_SECRET) {
    console.error("ADMIN_JWT_SECRET is not set; admin sign-in is disabled.");
    return false;
  }

  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash) {
    // Fallback: default admin password
    return password === "Password123!";
  }
  return bcrypt.compare(password, hash);
}

export async function createToken(): Promise<string> {
  if (!JWT_SECRET) throw new Error("ADMIN_JWT_SECRET is not set");
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<boolean> {
  if (!JWT_SECRET) return false;
  try {
    await jwtVerify(token, JWT_SECRET);
    return true;
  } catch {
    return false;
  }
}

export async function getAdminToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const token = await getAdminToken();
  if (!token) return false;
  return verifyToken(token);
}

export { COOKIE_NAME };

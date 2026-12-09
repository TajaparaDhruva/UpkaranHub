import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";

import { getSupabaseAdmin } from "@/lib/supabase";
import { errorResponse } from "@/lib/api-response";
import type { AuthUser, UserRole } from "@/types/auth";
import type { PublicUserRow } from "@/types/database";

export const AUTH_COOKIE_NAME = "upkaranhub_token";

type JwtPayload = {
  userId: string;
  role: UserRole;
};

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not configured.");
  }
  return secret;
}

export function serializeUser(user: PublicUserRow): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone || "",
    department: user.department || "",
  };
}

export function signAuthToken(
  payload: JwtPayload,
  rememberMe = false
): string {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: rememberMe ? "30d" : "7d",
  });
}

export function verifyAuthToken(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as Partial<JwtPayload>;
    if (
      typeof decoded.userId === "string" &&
      (decoded.role === "student" || decoded.role === "manager")
    ) {
      return {
        userId: decoded.userId,
        role: decoded.role,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function setAuthCookie(
  response: NextResponse,
  token: string,
  rememberMe = false
): void {
  const maxAgeSeconds = rememberMe
    ? 30 * 24 * 60 * 60
    : 7 * 24 * 60 * 60;

  response.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  });
}

export function clearAuthCookie(response: NextResponse): void {
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentAuthUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const payload = verifyAuthToken(token);
  if (!payload) {
    return null;
  }

  const supabase = getSupabaseAdmin();
  const { data: user, error } = await supabase
    .from("users")
    .select("id, name, email, role, phone, department, created_at, updated_at")
    .eq("id", payload.userId)
    .maybeSingle();

  if (error || !user) {
    return null;
  }

  return serializeUser(user as PublicUserRow);
}

type AuthCheckResult =
  | { user: AuthUser; error: null }
  | { user: null; error: NextResponse };

export async function requireAuth(): Promise<AuthCheckResult> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return {
      user: null,
      error: errorResponse("Authentication required. Please log in.", 401),
    };
  }

  const payload = verifyAuthToken(token);
  if (!payload) {
    return {
      user: null,
      error: errorResponse("Authentication required. Please log in.", 401),
    };
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: user, error } = await supabase
      .from("users")
      .select("id, name, email, role, phone, department, created_at, updated_at")
      .eq("id", payload.userId)
      .maybeSingle();

    if (error) {
      console.error("Authentication lookup failed:", error);
      return {
        user: null,
        error: errorResponse("Unable to verify session.", 500),
      };
    }

    if (!user) {
      return {
        user: null,
        error: errorResponse("Authentication required. Please log in.", 401),
      };
    }

    return { user: serializeUser(user as PublicUserRow), error: null };
  } catch (error) {
    console.error("Authentication check failed:", error);
    return {
      user: null,
      error: errorResponse("Unable to verify session.", 500),
    };
  }
}

export async function requireRole(
  allowedRoles: UserRole[]
): Promise<AuthCheckResult> {
  const authResult = await requireAuth();
  if (authResult.error) {
    return authResult;
  }

  if (!allowedRoles.includes(authResult.user.role)) {
    return {
      user: null,
      error: errorResponse(
        "You do not have permission to perform this action.",
        403
      ),
    };
  }

  return authResult;
}

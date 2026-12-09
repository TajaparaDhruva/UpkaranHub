import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { errorResponse, successResponse } from "@/lib/api-response";
import { serializeUser, setAuthCookie, signAuthToken } from "@/lib/auth";
import { formatZodErrors } from "@/lib/validation";
import { User } from "@/models/User";
import { loginSchema } from "@/validators/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return errorResponse("Invalid JSON request body.", 400);
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = formatZodErrors(parsed.error);
      return errorResponse(message, 400, fieldErrors);
    }

    const { email, password, rememberMe } = parsed.data;

    await connectToDatabase();

    const user = await User.findOne({ email }).select("+password");
    if (!user || !user.password) {
      return errorResponse("Invalid email or password.", 401);
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return errorResponse("Invalid email or password.", 401);
    }

    const authUser = serializeUser(user);
    const token = signAuthToken(
      { userId: authUser.id, role: authUser.role },
      Boolean(rememberMe)
    );

    const response = successResponse(
      { user: authUser },
      "Signed in successfully.",
      200
    );

    setAuthCookie(response, token, Boolean(rememberMe));
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return errorResponse("Unable to sign in. Please try again.", 500);
  }
}

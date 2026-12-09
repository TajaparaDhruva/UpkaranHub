import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { errorResponse, successResponse } from "@/lib/api-response";
import { serializeUser, setAuthCookie, signAuthToken } from "@/lib/auth";
import { formatZodErrors } from "@/lib/validation";
import { User } from "@/models/User";
import { registerSchema } from "@/validators/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return errorResponse("Invalid JSON request body.", 400);
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = formatZodErrors(parsed.error);
      return errorResponse(message, 400, fieldErrors);
    }

    const { name, email, password, role } = parsed.data;

    await connectToDatabase();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return errorResponse(
        "An account with this email already exists.",
        409,
        { email: ["An account with this email already exists."] }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const createdUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    const authUser = serializeUser(createdUser);
    const token = signAuthToken({
      userId: authUser.id,
      role: authUser.role,
    });

    const response = successResponse(
      { user: authUser },
      "Account created successfully.",
      201
    );

    setAuthCookie(response, token);
    return response;
  } catch (error) {
    console.error("Register error:", error);
    return errorResponse("Unable to create account. Please try again.", 500);
  }
}


import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      success: true,
      message: "UpkaranHub API is running successfully!",
      project: "UpkaranHub",
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}

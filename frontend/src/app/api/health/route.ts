import { connection, NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  await connection();
  let databaseStatus = "not_configured";

  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      const { error } = await supabase
        .from("resources")
        .select("id", { count: "exact", head: true });

      if (error) {
        throw error;
      }

      databaseStatus = "connected";
    } catch (error) {
      console.error("Health check Supabase connection error:", error);
      return NextResponse.json(
        {
          success: false,
          message: "UpkaranHub API is running, but Supabase connection failed.",
          project: "UpkaranHub",
          database: "disconnected",
          timestamp: new Date().toISOString(),
        },
        { status: 503 }
      );
    }
  }

  return NextResponse.json(
    {
      success: true,
      message: "UpkaranHub API is running successfully!",
      project: "UpkaranHub",
      database: databaseStatus,
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}

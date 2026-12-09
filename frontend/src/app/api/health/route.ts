import mongoose from "mongoose";
import { connection, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";

export async function GET() {
  await connection();
  let databaseStatus = "not_configured";

  if (process.env.MONGODB_URI) {
    try {
      await connectToDatabase();
      if (mongoose.connection.db) {
        await mongoose.connection.db.admin().ping();
      }
      databaseStatus = "connected";
    } catch (error) {
      console.error("Health check database connection error:", error);
      return NextResponse.json(
        {
          success: false,
          message: "UpkaranHub API is running, but database connection failed.",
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

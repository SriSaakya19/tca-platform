import { NextResponse } from "next/server";
import { getBattleStatistics } from "@/lib/battle-statistics";

export async function GET() {
  try {
    const statistics = await getBattleStatistics();

    return NextResponse.json({
      success: true,
      formats: statistics.formats,
    });
  } catch (error) {
    console.error("TCA Battle API Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to load TCA multi-format cricket data.",
        details:
          error instanceof Error
            ? error.message
            : "Unknown server error",
      },
      { status: 500 }
    );
  }
}
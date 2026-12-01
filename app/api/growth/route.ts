
import { NextRequest, NextResponse } from "next/server";
import { getPlayerCareerStatisticsByName } from "@/lib/statistics";

const noStoreHeaders = {
  "Cache-Control": "no-store, max-age=0",
};

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;

    const playerName = (
      params.get("player") ||
      params.get("slug") ||
      ""
    ).trim();

    if (!playerName) {
      return NextResponse.json(
        {
          career: null,
          source: "TCA Cricket Intelligence",
          note: "A player name is required to load the growth profile.",
          error: "Missing player parameter.",
        },
        {
          status: 400,
          headers: noStoreHeaders,
        }
      );
    }

    const career = await getPlayerCareerStatisticsByName(playerName);

    if (!career) {
      return NextResponse.json(
        {
          career: null,
          source: "TCA Cricket Intelligence",
          note: "No verified career statistics were found for this player.",
          error: `No player statistics found for ${playerName}.`,
        },
        {
          status: 404,
          headers: noStoreHeaders,
        }
      );
    }

    return NextResponse.json(
      {
        career,
        source: "TCA Cricket Intelligence",
        note: "Player career statistics loaded successfully.",
      },
      {
        status: 200,
        headers: noStoreHeaders,
      }
    );
  } catch (error) {
    console.error("[TCA Growth API Error]:", error);

    return NextResponse.json(
      {
        career: null,
        source: "TCA Cricket Intelligence",
        note: "Unable to load the player growth profile at this time.",
        error: "Internal server error while loading player statistics.",
      },
      {
        status: 500,
        headers: noStoreHeaders,
      }
    );
  }
}

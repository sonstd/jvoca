import type { NextRequest } from "next/server";
import { parseLevel, respond } from "@/lib/api-server";
import { listStudyProgress } from "@/lib/store";

export async function GET(request: NextRequest) {
  return respond(async (userId) =>
    listStudyProgress(
      userId,
      parseLevel(request.nextUrl.searchParams.get("level")),
    ),
  );
}

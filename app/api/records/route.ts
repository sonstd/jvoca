import type { NextRequest } from "next/server";
import { parseLevel, respond } from "@/lib/api-server";
import { listTests } from "@/lib/store";

export async function GET(request: NextRequest) {
  return respond(async (userId) =>
    listTests(userId, parseLevel(request.nextUrl.searchParams.get("level"))),
  );
}

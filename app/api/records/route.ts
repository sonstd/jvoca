import type { NextRequest } from "next/server";
import { ApiError, parseLevel, respond } from "@/lib/api-server";
import { listTests } from "@/lib/store";

export async function GET(request: NextRequest) {
  return respond(async (userId) => {
    const params = request.nextUrl.searchParams;
    const part = params.get("part");
    if (part !== null && !/^\d+$/.test(part)) {
      throw new ApiError(400, "잘못된 파트입니다.");
    }
    return listTests(
      userId,
      parseLevel(params.get("level")),
      part === null ? undefined : Number(part),
    );
  });
}

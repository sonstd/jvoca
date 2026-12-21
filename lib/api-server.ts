import "server-only";
import { auth } from "@/auth";
import { DatabaseSetupError } from "./db";
import { getPartWordIds } from "./words";
import { isLevel, type Level } from "./types";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Runs a handler for the signed-in user and turns the result into JSON. */
export async function respond(handler: (userId: string) => Promise<unknown>) {
  // Outside the try block: during a build this rejects to mark the route as
  // dynamic, and Next.js needs to see that rejection.
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return Response.json({ message: "로그인이 필요합니다." }, { status: 401 });
  }
  try {
    return Response.json((await handler(userId)) ?? { ok: true });
  } catch (error) {
    if (error instanceof ApiError) {
      return Response.json({ message: error.message }, { status: error.status });
    }
    console.error(error);
    const message =
      error instanceof DatabaseSetupError
        ? error.message
        : "서버에서 문제가 발생했습니다.";
    return Response.json({ message }, { status: 500 });
  }
}

export function parseLevel(value: string | null): Level {
  if (!isLevel(value)) throw new ApiError(404, "없는 레벨입니다.");
  return value;
}

export function parsePart(params: { level: string; part: string }) {
  const level = parseLevel(params.level);
  const part = Number(params.part);
  if (!getPartWordIds(level, part)) throw new ApiError(404, "없는 파트입니다.");
  return { level, part };
}

export async function parseBody(request: Request): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null) {
    throw new ApiError(400, "잘못된 요청입니다.");
  }
  return body;
}

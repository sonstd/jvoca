import { parsePart, respond } from "@/lib/api-server";
import { openTest, resetTest } from "@/lib/store";

type Context = RouteContext<"/api/test/[level]/[part]">;

/** Resumes the part's unfinished test or starts a new one. */
export async function POST(_request: Request, { params }: Context) {
  return respond(async (userId) =>
    openTest({ userId, ...parsePart(await params) }),
  );
}

/** Clears the unfinished test's answers and reshuffles. */
export async function DELETE(_request: Request, { params }: Context) {
  return respond(async (userId) =>
    resetTest({ userId, ...parsePart(await params) }),
  );
}

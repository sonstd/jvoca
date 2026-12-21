import { ApiError, parseBody, parsePart, respond } from "@/lib/api-server";
import { openStudy, resetStudy, saveStudyPosition } from "@/lib/store";
import { getPartWordIds } from "@/lib/words";

type Context = RouteContext<"/api/study/[level]/[part]">;

/** Opens the part, fixing a random word order on the first visit. */
export async function POST(_request: Request, { params }: Context) {
  return respond(async (userId) =>
    openStudy({ userId, ...parsePart(await params) }),
  );
}

export async function PATCH(request: Request, { params }: Context) {
  return respond(async (userId) => {
    const { level, part } = parsePart(await params);
    const { position } = await parseBody(request);
    const total = getPartWordIds(level, part)!.length;
    if (
      typeof position !== "number" ||
      !Number.isInteger(position) ||
      position < 0 ||
      position >= total
    ) {
      throw new ApiError(400, "잘못된 위치입니다.");
    }
    await saveStudyPosition({ userId, level, part }, position);
  });
}

/** Clears progress and reshuffles. */
export async function DELETE(_request: Request, { params }: Context) {
  return respond(async (userId) =>
    resetStudy({ userId, ...parsePart(await params) }),
  );
}

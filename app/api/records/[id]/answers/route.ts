import { ApiError, parseBody, respond } from "@/lib/api-server";
import { saveAnswer } from "@/lib/store";

export async function PUT(
  request: Request,
  { params }: RouteContext<"/api/records/[id]/answers">,
) {
  return respond(async (userId) => {
    const { wordId, known } = await parseBody(request);
    if (typeof wordId !== "string" || typeof known !== "boolean") {
      throw new ApiError(400, "잘못된 답변입니다.");
    }
    const result = await saveAnswer(userId, (await params).id, wordId, known);
    if (!result) throw new ApiError(404, "테스트 기록을 찾을 수 없습니다.");
    return result;
  });
}

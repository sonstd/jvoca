import { ApiError, respond } from "@/lib/api-server";
import { deleteTest, getTest } from "@/lib/store";

type Context = RouteContext<"/api/records/[id]">;

export async function GET(_request: Request, { params }: Context) {
  return respond(async (userId) => {
    const test = await getTest(userId, (await params).id);
    if (!test) throw new ApiError(404, "테스트 기록을 찾을 수 없습니다.");
    return test;
  });
}

export async function DELETE(_request: Request, { params }: Context) {
  return respond(async (userId) => deleteTest(userId, (await params).id));
}

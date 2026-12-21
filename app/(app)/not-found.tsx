import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <h1 className="text-xl font-bold">페이지를 찾을 수 없습니다</h1>
      <Link href="/study/n5" className="btn mt-4">
        학습 페이지로 이동
      </Link>
    </div>
  );
}
